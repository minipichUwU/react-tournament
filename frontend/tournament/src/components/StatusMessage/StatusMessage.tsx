import './StatusMessage.scss'

export interface StatusMessageProps {
  type: 'loading' | 'empty'
  message: string
}

export function StatusMessage({ type, message }: StatusMessageProps) {
  return <div className={type}>{message}</div>
}
