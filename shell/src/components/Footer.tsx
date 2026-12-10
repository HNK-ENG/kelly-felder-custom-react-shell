const footerSections = [
  {
    title: 'Customer Service',
    links: ['Contact Us', 'Shipping & Delivery', 'Returns & Refunds', 'FAQ'],
  },
  {
    title: 'About Kelly Felder',
    links: ['Our Story', 'Sustainability', 'Careers', 'Press'],
  },
  {
    title: 'Legal',
    links: [
      'Terms & Conditions',
      'Privacy Policy',
      'Cookie Settings',
      'Imprint',
    ],
  },
]

function Footer() {
  return (
    <footer className="border-border bg-background text-foreground border-t">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <img src="/logo.svg" alt="Kelly Felder" className="h-20 w-20" />
          {footerSections.map((section) => (
            <div key={section.title}>
              <h3 className="text-foreground-muted text-xs font-semibold tracking-wide uppercase">
                {section.title}
              </h3>
              <ul className="mt-4 space-y-2">
                {section.links.map((link) => (
                  <li key={link}>
                    <a href="#" className="hover:text-primary-hover text-sm">
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-border text-foreground-muted mt-10 border-t pt-6 text-xs">
          © {new Date().getFullYear()} Kelly Felder. All rights reserved.
        </div>
      </div>
    </footer>
  )
}

export default Footer
