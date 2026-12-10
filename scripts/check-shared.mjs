import { existsSync, readFileSync } from 'node:fs'
import { basename, dirname, resolve } from 'node:path'
import { isDeepStrictEqual } from 'node:util'

const current = process.cwd()
const siblingName = {
  rokada: 'signum',
  'rokada-site': 'signum-site',
  signum: 'rokada',
  'signum-site': 'rokada-site',
}[basename(current)]
const sibling = process.argv[2]
  ? resolve(process.argv[2])
  : siblingName && resolve(dirname(current), siblingName)

if (!sibling || !existsSync(resolve(sibling, 'package.json'))) {
  console.error('Second frontend checkout not found. Run pnpm check:shared ../other-frontend.')
  process.exit(1)
}
const files = [
  'shared/api/index.ts',
  'shared/components/Modal.tsx',
  'shared/lib/useFetch.ts',
  'shared/ui/CatalogSearchInput.tsx',
  'shared/ui/Input.tsx',
  'shared/ui/Textarea.tsx',
  'domains/consultation/components/ConsultationForm.tsx',
  'domains/consultation/components/ConsultationModal.tsx',
  'domains/object/components/ObjectDescriptionModal.tsx',
  'domains/product/getCatalogProduct.ts',
  'app/catalog/products/[categoryId]/page.tsx',
  'app/catalog/products/[categoryId]/ProductList.tsx',
  'app/objects/ObjectList.tsx',
  'app/error.tsx',
  'app/loading.tsx',
  'package.json',
  'pnpm-lock.yaml',
  'pnpm-workspace.yaml',
  'scripts/smoke-dependencies.mjs',
  'scripts/build-sharp.mjs',
  'scripts/smoke-standalone.mjs',
  'Dockerfile',
  'next.config.ts',
  'tests/HomeMap.test.tsx',
  'vitest.config.mts',
  'tests/ConsultationForm.test.tsx',
  'tests/CatalogSearchInput.test.tsx',
  'tests/Modal.test.tsx',
  'tests/useFetch.test.tsx',
  'tests/api.test.ts',
  'tests/getCatalogProduct.test.ts',
]

for (const file of files) {
  const currentContent = readFileSync(resolve(current, file))
  const siblingContent = readFileSync(resolve(sibling, file))
  let matches = currentContent.equals(siblingContent)

  if (file === 'package.json') {
    const currentPackage = JSON.parse(currentContent.toString())
    const siblingPackage = JSON.parse(siblingContent.toString())
    // Repository names identify each brand; dependency and script settings must match.
    delete currentPackage.name
    delete siblingPackage.name
    matches = isDeepStrictEqual(currentPackage, siblingPackage)
  }

  if (!matches) {
    console.error(`Shared implementation differs: ${file}`)
    process.exitCode = 1
  }
}
if (!process.exitCode) console.log(`Shared implementation matches in ${files.length} files.`)
