import Image from 'next/image'
import Link from 'next/link'

// The file's real proportions. Change these two numbers to match your logo;
// they only set the aspect ratio. The displayed size comes from the CSS below.
const LOGO_W = 60
const LOGO_H = 191

export function Logo({
    href,
    withName = true,
    className = 'h-8',
}: {
    href?: string          // omit for a non-clickable logo
    withName?: boolean     // set false if your logo image already contains the name
    className?: string     // display height, e.g. 'h-8' or 'h-12'
}) {
    const content = (
        <span className="inline-flex items-center gap-2">
            <Image
                src="/logo.svg"
                // Next the name in text? Then the image is decoration. Otherwise it must be described.
                alt={withName ? '' : 'Patient Monitor'}
                width={LOGO_W}
                height={LOGO_H}
                priority
                className={`${className} w-auto`}
            />
            {withName && <span className="font-semibold">Patient Monitor</span>}
        </span>
    )

    return href ? (
        <Link href={href} aria-label="Patient Monitor home">{content}</Link>
    ) : (
        content
    )
}
