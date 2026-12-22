import { homeTextHtml } from "@lib/util/home-seo"

/** Home paragraph: the text saved in the admin (links and bold), or `children`. */
export default function HomeText({
  html,
  countryCode,
  className = "",
  children,
}: {
  html?: string
  countryCode: string
  className?: string
  children: React.ReactNode
}) {
  const safe = html ? homeTextHtml(html, countryCode) : ""
  if (!safe) return <p className={className}>{children}</p>
  return (
    <p
      className={`${className} [&_a]:text-main-color-dark [&_a]:underline [&_a]:underline-offset-2 [&_strong]:font-bold [&_strong]:text-gray-800`}
      dangerouslySetInnerHTML={{ __html: safe }}
    />
  )
}
