export default function Logo({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
      <rect x="1" y="1" width="8" height="8" fill="currentColor" />
      <rect x="11" y="1" width="8" height="8" fill="currentColor" />
      <rect x="1" y="11" width="8" height="8" fill="currentColor" />
      <rect x="11" y="11" width="8" height="8" fill="#C98A2B" />
    </svg>
  )
}
