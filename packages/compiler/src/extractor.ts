import { Project, SyntaxKind, Node } from 'ts-morph';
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

          // Helper to extract docs from a node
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
                       description = comment.trim(); // Override description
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

            // Try extracting docs from VariableStatement (most common for const x = ...)
            const varDeclList = parent.getParent();
            if (Node.isVariableDeclarationList(varDeclList)) {
              const varStmt = varDeclList.getParent();
              if (Node.isVariableStatement(varStmt)) {
                 extractDocs(varStmt);
              }
            }

            // Also try the declaration itself (less common but possible)
            if (!description) {
               extractDocs(parent);
            }
          }

          actions.push({
            id: `${sourceFile.getBaseNameWithoutExtension()}.${actionName}`,
            name: actionName,
            component: sourceFile.getBaseNameWithoutExtension(),
            description: description.trim(),
            prompts,
            filePath: path.relative(rootDir, sourceFile.getFilePath()),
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
}
