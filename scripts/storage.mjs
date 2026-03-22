import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import {
  createDatabaseBackup,
  exportDataSnapshot,
  getStorageInfo,
} from '../packages/checklist-core/src/server.ts'

function printUsage() {
  console.error('Usage: pnpm storage <info|backup|export> [--output <path>]')
}

function parseOutputPath(argv) {
  const outputFlagIndex = argv.indexOf('--output')

  if (outputFlagIndex === -1) {
    return undefined
  }

  const outputPath = argv[outputFlagIndex + 1]

  if (!outputPath || outputPath.startsWith('--')) {
    throw new Error('Missing value for --output')
  }

  return path.resolve(outputPath)
}

function printInfo() {
  const info = getStorageInfo()
  const rootExists = fs.existsSync(info.root)
  const databaseExists = fs.existsSync(info.databasePath)

  console.log(
    JSON.stringify(
      {
        ...info,
        rootExists,
        databaseExists,
      },
      null,
      2,
    ),
  )
}

async function main() {
  const [command, ...rest] = process.argv.slice(2)

  if (!command) {
    printUsage()
    process.exitCode = 1
    return
  }

  switch (command) {
    case 'info': {
      printInfo()
      return
    }
    case 'backup': {
      const outputPath = parseOutputPath(rest)
      const result = await createDatabaseBackup(outputPath)

      console.log(
        JSON.stringify(
          {
            root: result.root,
            databasePath: result.databasePath,
            backupPath: result.backupPath,
          },
          null,
          2,
        ),
      )
      return
    }
    case 'export': {
      const outputPath = parseOutputPath(rest)
      const result = await exportDataSnapshot(outputPath)

      console.log(
        JSON.stringify(
          {
            root: result.root,
            databasePath: result.databasePath,
            exportPath: result.exportPath,
            counts: result.snapshot.counts,
          },
          null,
          2,
        ),
      )
      return
    }
    default:
      printUsage()
      process.exitCode = 1
  }
}

await main()
