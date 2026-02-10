import { Project, SyntaxKind, Node, ObjectLiteralExpression, CallExpression } from 'ts-morph';
import path from 'path';
import fs from 'fs/promises';

export class Extractor {
  constructor(private options: { rootRequest?: string } = {}) {}

  async scan() {
    const rootDir = this.options.rootRequest || process.cwd();
    const tsConfigPath = path.join(rootDir, 'tsconfig.json');

    try {
      await fs.access(tsConfigPath);
    } catch {
      console.warn('[ArkJS] No tsconfig.json found, skipping extraction.');
      return;
    }

    const project = new Project({
      tsConfigFilePath: tsConfigPath,
      skipAddingFilesFromTsConfig: false,
    });

    const actions = [];
    const sourceFiles = project.getSourceFiles();

    for (const sourceFile of sourceFiles) {
      if (sourceFile.getFilePath().includes('node_modules')) continue;

      const callExpressions = sourceFile.getDescendantsOfKind(SyntaxKind.CallExpression);

      for (const call of callExpressions) {
        const expression = call.getExpression();
        if (expression.getText() === 'useAction') {

          let actionName = 'anonymous';
          let description = '';
          let prompts: string[] = [];
          let jsonSchema: any = { type: 'object', properties: {} };

          const extractDocs = (node: any) => {
            if (typeof node.getJsDocs !== 'function') return false;
            const docs = node.getJsDocs();
            if (docs.length > 0) {
              description = docs[0].getDescription();
              for (const doc of docs) {
                for (const tag of doc.getTags()) {
                   const tagName = tag.getTagName();
                   if (tagName === 'prompt') {
                     const comment = tag.getComment();
                     if (typeof comment === 'string') {
                       prompts.push(comment.trim());
                     }
                   }
                   if (tagName === 'description') {
                     const comment = tag.getComment();
                     if (typeof comment === 'string') {
                       description = comment.trim();
                     }
                   }
                }
              }
              return true;
            }
            return false;
          };

          const parent = call.getParent();
          if (Node.isVariableDeclaration(parent)) {
            actionName = parent.getName();
            const varDeclList = parent.getParent();
            if (Node.isVariableDeclarationList(varDeclList)) {
              const varStmt = varDeclList.getParent();
              if (Node.isVariableStatement(varStmt)) {
                 extractDocs(varStmt);
              }
            }
            if (!description) {
               extractDocs(parent);
            }
          }

          const args = call.getArguments();
          if (args.length > 0 && Node.isObjectLiteralExpression(args[0])) {
             const config = args[0] as ObjectLiteralExpression;
             const schemaProp = config.getProperty('schema');
             if (schemaProp && Node.isPropertyAssignment(schemaProp)) {
                 const initializer = schemaProp.getInitializer();
                 if (initializer) {
                     jsonSchema = this.parseZodChain(initializer);
                 }
             }

             const nameProp = config.getProperty('name');
             if (nameProp && Node.isPropertyAssignment(nameProp)) {
                 const nameInit = nameProp.getInitializer();
                 if (nameInit && Node.isStringLiteral(nameInit)) {
                     actionName = nameInit.getLiteralText();
                 }
             }
          }

          actions.push({
            id: `${sourceFile.getBaseNameWithoutExtension()}.${actionName}`,
            name: actionName,
            component: sourceFile.getBaseNameWithoutExtension(),
            description: description.trim(),
            prompts,
            filePath: path.relative(rootDir, sourceFile.getFilePath()),
            schema: jsonSchema
          });
        }
      }
    }

    const outDir = path.join(rootDir, '.arkjs');
    await fs.mkdir(outDir, { recursive: true });
    await fs.writeFile(
      path.join(outDir, 'tools.json'),
      JSON.stringify({ tools: actions }, null, 2)
    );
  }

  private parseZodChain(node: Node): any {
      if (Node.isCallExpression(node)) {
          const expression = node.getExpression();
          const args = node.getArguments();

          if (Node.isPropertyAccessExpression(expression)) {
              const methodName = expression.getName();
              const base = expression.getExpression();

              if (methodName === 'object') {
                  const props: any = {};
                  const required: string[] = [];

                  if (args.length > 0 && Node.isObjectLiteralExpression(args[0])) {
                      const objectLiteral = args[0] as ObjectLiteralExpression;
                      for (const prop of objectLiteral.getProperties()) {
                          if (Node.isPropertyAssignment(prop)) {
                              const name = prop.getName();
                              const initializer = prop.getInitializer();
                              if (initializer) {
                                  props[name] = this.parseZodChain(initializer);
                                  if (!this.isOptional(initializer)) {
                                      required.push(name);
                                  }
                              }
                          }
                      }
                  }
                  return { type: 'object', properties: props, required };
              }

              // NEW: Array Support
              if (methodName === 'array') {
                  // z.array(schema) -> args[0]
                  if (args.length > 0) {
                      return {
                          type: 'array',
                          items: this.parseZodChain(args[0])
                      };
                  }
              }

              // NEW: Enum Support (z.enum(['a', 'b']))
              if (methodName === 'enum') {
                  if (args.length > 0 && Node.isArrayLiteralExpression(args[0])) {
                      const values = args[0].getElements().map(el => {
                          if (Node.isStringLiteral(el)) return el.getLiteralText();
                          return null;
                      }).filter(Boolean);
                      return { type: 'string', enum: values };
                  }
              }

              if (methodName === 'string') return { type: 'string' };
              if (methodName === 'number') return { type: 'number' };
              if (methodName === 'boolean') return { type: 'boolean' };

              if (methodName === 'describe' && args.length > 0 && Node.isStringLiteral(args[0])) {
                  const baseSchema = this.parseZodChain(base);
                  baseSchema.description = (args[0] as any).getLiteralText();
                  return baseSchema;
              }

              if (methodName === 'min' || methodName === 'max' || methodName === 'optional') {
                  return this.parseZodChain(base);
              }
          }
      }

      // Handle z.array/z.enum when called directly on Zod object (not chained)?
      // ts-morph node traversal usually handles `z.string()` as a call expression.

      return { type: 'object', properties: {} };
  }

  private isOptional(node: Node): boolean {
      if (Node.isCallExpression(node)) {
          const expression = node.getExpression();
          if (Node.isPropertyAccessExpression(expression)) {
              if (expression.getName() === 'optional') return true;
              return this.isOptional(expression.getExpression());
          }
      }
      return false;
  }
}
