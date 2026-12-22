import { createFileRoute } from '@tanstack/react-router'
import { TableStage } from '../shell/room-parts.ts'

export const Route = createFileRoute('/room/$slug/')({ component: TableStage })
