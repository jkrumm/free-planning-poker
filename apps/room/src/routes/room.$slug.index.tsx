import { createFileRoute } from '@tanstack/react-router'
import { TableStage } from '../shell/table-stage.tsx'

export const Route = createFileRoute('/room/$slug/')({ component: TableStage })
