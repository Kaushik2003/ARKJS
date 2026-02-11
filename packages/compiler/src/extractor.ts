import { Project, SyntaxKind, Node, ObjectLiteralExpression, CallExpression, SourceFile } from 'ts-morph';
import path from 'path';
import fs from 'fs/promises';

export class Extractor {
  private project: Project | null = null;
  // Cache actions per file path to support incremental updates
  private actionCache = new Map<string, any[]>();

  constructor(private options: { rootRequest?: string } = {}) {}

  private async getProject() {
    if (this.project) return this.project;

    const rootDir = this.options.rootRequest || process.cwd();
    const tsConfigPath = path.join(rootDir, 'tsconfig.json');

    try {
      await fs.access(tsConfigPath);
    } catch {
      console.warn('[ArkJS] No tsconfig.json found, skipping extraction.');
      return null;
    }

    this.project = new Project({
      tsConfigFilePath: tsConfigPath,
      skipAddingFilesFromTsConfig: false,
    });
    return this.project;
  }

  async scan() {
    const project = await this.getProject();
    if (!project) return;

    const sourceFiles = project.getSourceFiles();

    for (const sourceFile of sourceFiles) {
      if (sourceFile.getFilePath().includes('node_modules')) continue;
      this.processFile(sourceFile);
    }

    await this.writeManifest();
  }

  async incrementalScan(changedFiles: string[]) {
    const project = await this.getProject();
    if (!project) return;

    for (const filePath of changedFiles) {
      if (filePath.includes('node_modules')) continue;

      const sourceFile = project.getSourceFile(filePath);
      if (sourceFile) {
        await sourceFile.refreshFromFileSystem();
        this.processFile(sourceFile);
      } else {
        // Handle potentially new files
        const newFile = project.addSourceFileAtPathIfExists(filePath);
        if (newFile) {
            this.processFile(newFile);
        }
      }
    }

    await this.writeManifest();
  }

  private processFile(sourceFile: SourceFile) {
    const filePath = sourceFile.getFilePath();
    const rootDir = this.options.rootRequest || process.cwd();
    const actions = [];

    const callExpressions = sourceFile.getDescendantsOfKind(SyntaxKind.CallExpression);

    for (const call of callExpressions) {
      const expression = call.getExpression();
      if (expression.getText() === 'useAction') {

        let actionName = 'anonymous';
        let description = '';
        let scopes: string[] = [];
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
           // Handle destructuring: const [fn] = ...
           const nameNode = parent.getNameNode();
           if (Node.isArrayBindingPattern(nameNode)) {
               const elements = nameNode.getElements();
               if (elements.length > 0 && Node.isBindingElement(elements[0])) {
                   actionName = elements[0].getName();
               }
           } else {
               actionName = parent.getName();
           }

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
        let configObject: ObjectLiteralExpression | undefined;
        let functionNameFromArg: string | undefined;

        if (args.length > 0) {
           const firstArg = args[0];
           if (Node.isFunctionExpression(firstArg)) {
               const nameNode = firstArg.getNameNode();
               if (nameNode) functionNameFromArg = nameNode.getText();
               if (args.length > 1 && Node.isObjectLiteralExpression(args[1])) {
                   configObject = args[1] as ObjectLiteralExpression;
               }
           } else if (Node.isArrowFunction(firstArg)) {
               if (args.length > 1 && Node.isObjectLiteralExpression(args[1])) {
                   configObject = args[1] as ObjectLiteralExpression;
               }
           } else if (Node.isIdentifier(firstArg)) {
               functionNameFromArg = firstArg.getText();
               if (args.length > 1 && Node.isObjectLiteralExpression(args[1])) {
                   configObject = args[1] as ObjectLiteralExpression;
               }
           } else if (Node.isObjectLiteralExpression(firstArg)) {
               configObject = firstArg as ObjectLiteralExpression;
           }
        }

        // 1. Name from Variable Declaration (already set in actionName)

        // 2. Name from Function Argument (overrides variable name)
        if (functionNameFromArg) {
            actionName = functionNameFromArg;
        }

        if (configObject) {
           const schemaProp = configObject.getProperty('schema');
           if (schemaProp && Node.isPropertyAssignment(schemaProp)) {
               const initializer = schemaProp.getInitializer();
               if (initializer) {
                   jsonSchema = this.parseZodChain(initializer);
               }
           }

           // 3. Name from Config (overrides everything)
           const nameProp = configObject.getProperty('name');
           if (nameProp && Node.isPropertyAssignment(nameProp)) {
               const nameInit = nameProp.getInitializer();
               if (nameInit && Node.isStringLiteral(nameInit)) {
                   actionName = nameInit.getLiteralText();
               }
           }

           // Extract scopes
           const scopesProp = configObject.getProperty('scopes');
           if (scopesProp && Node.isPropertyAssignment(scopesProp)) {
               const initializer = scopesProp.getInitializer();
               if (initializer && Node.isArrayLiteralExpression(initializer)) {
                   scopes = initializer.getElements().map(el => {
                       if (Node.isStringLiteral(el)) return el.getLiteralText();
                       return null;
                   }).filter(Boolean) as string[];
               }
           }
        }

        actions.push({
          id: `${sourceFile.getBaseNameWithoutExtension()}.${actionName}`,
          name: actionName,
          component: sourceFile.getBaseNameWithoutExtension(),
          description: description.trim(),
          scopes,
          prompts,
          filePath: path.relative(rootDir, filePath),
          schema: jsonSchema
        });
      }
    }

    if (actions.length > 0) {
        this.actionCache.set(filePath, actions);
    } else {
        this.actionCache.delete(filePath);
    }
  }

  private async writeManifest() {
      const rootDir = this.options.rootRequest || process.cwd();
      const allActions = Array.from(this.actionCache.values()).flat();

      const outDir = path.join(rootDir, '.arkjs');
      await fs.mkdir(outDir, { recursive: true });
      await fs.writeFile(
        path.join(outDir, 'tools.json'),
        JSON.stringify({ tools: allActions }, null, 2)
      );
  }

  private parseZodChain(node: Node): any {
      if (Node.isObjectLiteralExpression(node)) {
          const props: any = {};
          const required: string[] = [];

          for (const prop of node.getProperties()) {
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
          return { type: 'object', properties: props, required };
      }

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

              if (methodName === 'array') {
                  if (args.length > 0) {
                      return {
                          type: 'array',
                          items: this.parseZodChain(args[0])
                      };
                  }
              }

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

              if (methodName === 'nullable') {
                  const baseSchema = this.parseZodChain(base);
                  if (baseSchema.type && !Array.isArray(baseSchema.type)) {
                      baseSchema.type = [baseSchema.type, 'null'];
                  }
                  return baseSchema;
              }

              if (methodName === 'literal') {
                   if (args.length > 0) {
                       const arg = args[0];
                       if (Node.isStringLiteral(arg)) return { type: 'string', const: arg.getLiteralValue() };
                       if (Node.isNumericLiteral(arg)) return { type: 'number', const: arg.getLiteralValue() };
                       if (arg.getKind() === SyntaxKind.TrueKeyword) return { type: 'boolean', const: true };
                       if (arg.getKind() === SyntaxKind.FalseKeyword) return { type: 'boolean', const: false };
                   }
              }

              if (methodName === 'min' || methodName === 'max' || methodName === 'optional') {
                  return this.parseZodChain(base);
              }
          }
      }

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
