import { siteConfig } from "@/lib/config";

export function Footer() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col items-center justify-between gap-4 py-8 md:flex-row md:py-6">
          <div className="flex flex-col items-center gap-2 text-sm text-muted-foreground md:items-start">
            <img
              src="/brand/iflab-platform-dark.svg"
              alt="Informatics Platform"
              loading="lazy"
              decoding="async"
              draggable={false}
              className="mb-1 h-5 w-auto opacity-85 select-none dark:hidden"
            />
            <img
              src="/brand/iflab-platform-light.svg"
              alt="Informatics Platform"
              loading="lazy"
              decoding="async"
              draggable={false}
              className="mb-1 hidden h-5 w-auto opacity-85 select-none dark:block"
            />
            <p>&copy; {new Date().getFullYear()} Informatics Laboratory Telkom University.</p>
            <p>
              Hubungi kami:{" "}
              <a
                href={`mailto:${siteConfig.links.email}`}
                className="font-medium text-foreground transition-colors hover:text-primary hover:underline"
              >
                {siteConfig.links.email}
              </a>
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4 text-sm font-medium text-muted-foreground">
            <a
              href="/tentang"
              className="underline-offset-4 transition-colors hover:text-primary hover:underline"
            >
              Tentang
            </a>
            <a
              href="/post"
              className="underline-offset-4 transition-colors hover:text-primary hover:underline"
            >
              Pengumuman
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
