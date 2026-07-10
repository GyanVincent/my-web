import { createFileRoute, Link } from "@tanstack/react-router";
import { Download, MapPin, Mail } from "lucide-react";
import { LOGO_URL, SITE } from "@/lib/site";
import { Reveal, SectionHeader } from "@/components/ui-custom/Reveal";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: `About ${SITE.short}` },
      {
        name: "description",
        content: `${SITE.description} Learn more about my background, skills, and certifications.`,
      },
      { property: "og:title", content: `About ${SITE.short}` },
      { property: "og:description", content: SITE.description },
      { property: "og:url", content: "/about" },
      { property: "og:image", content: LOGO_URL },
    ],
    links: [{ rel: "canonical", href: "/about" }],
  }),
  component: About,
});

function About() {
  const { data: profile } = useQuery({
    queryKey: ["profile"],
    queryFn: async () =>
      (await supabase.from("profiles").select("*").order("created_at").limit(1).maybeSingle()).data,
  });
  const { data: skills = [] } = useQuery({
    queryKey: ["skills"],
    queryFn: async () => (await supabase.from("skills").select("*").order("sort_order")).data ?? [],
  });
  const { data: certs = [] } = useQuery({
    queryKey: ["certificates"],
    queryFn: async () =>
      (await supabase.from("certificates").select("*").order("sort_order")).data ?? [],
  });

  const bySource = (skills ?? []).reduce<Record<string, typeof skills>>((acc, s) => {
    (acc[s.category] ||= []).push(s);
    return acc;
  }, {} as any);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-20">
      {/* Hero Section */}
      <Reveal>
        <div className="text-center mb-20">
          <div className="inline-flex items-center gap-3 mb-6">
            <div className="h-px w-8 bg-gradient-to-r from-brand to-transparent"></div>
            <span className="text-xs uppercase tracking-[0.2em] text-brand font-semibold">
              About
            </span>
            <div className="h-px w-8 bg-gradient-to-l from-brand to-transparent"></div>
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold mb-6 bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
            {profile?.headline ?? SITE.tagline}
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            {profile?.bio || SITE.description}
          </p>
        </div>
      </Reveal>

      {/* Contact Info Cards */}
      <Reveal delay={0.1}>
        <div className="grid sm:grid-cols-3 gap-6 mb-20">
          <div className="glass rounded-2xl p-8 border border-white/5 text-center hover:border-brand/50 transition">
            <MapPin size={24} className="mx-auto mb-3 text-brand" />
            <p className="text-sm text-muted-foreground mb-1">Location</p>
            <p className="font-medium text-foreground">{profile?.location || SITE.location}</p>
          </div>
          <div className="glass rounded-2xl p-8 border border-white/5 text-center hover:border-brand/50 transition">
            <Mail size={24} className="mx-auto mb-3 text-brand" />
            <p className="text-sm text-muted-foreground mb-1">Email</p>
            <a
              href={`mailto:${SITE.email}`}
              className="font-medium text-foreground hover:text-brand transition break-all text-sm"
            >
              {SITE.email}
            </a>
          </div>
          <div className="glass rounded-2xl p-8 border border-white/5 text-center hover:border-brand/50 transition">
            <Download size={24} className="mx-auto mb-3 text-brand" />
            <p className="text-sm text-muted-foreground mb-2">Resume</p>
            {profile?.cv_url ? (
              <a
                href={profile.cv_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex text-sm font-medium text-brand hover:text-brand-violet transition"
              >
                Download CV
              </a>
            ) : (
              <p className="text-sm text-muted-foreground">Coming soon</p>
            )}
          </div>
        </div>
      </Reveal>

      {/* Skills Section */}
      <Reveal delay={0.2}>
        <div className="mb-20">
          <h2 className="text-3xl font-bold mb-3">Skills & Expertise</h2>
          <div className="h-1 w-16 bg-gradient-to-r from-brand to-brand-violet rounded-full mb-12"></div>

          <div className="space-y-12">
            {Object.entries(bySource).map(([cat, items], idx) => (
              <Reveal key={cat} delay={0.1 * (idx + 1)}>
                <div>
                  <h3 className="text-sm uppercase tracking-[0.2em] text-brand font-bold mb-6 flex items-center gap-2">
                    <span className="h-1 w-6 bg-brand rounded-full"></span>
                    {cat}
                  </h3>
                  <div className="grid sm:grid-cols-2 gap-8">
                    {items.map((s) => (
                      <div key={s.id}>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-foreground">{s.name}</span>
                          <span className="text-xs text-brand font-semibold">{s.level}%</span>
                        </div>
                        <div className="h-2 rounded-full bg-white/5 overflow-hidden border border-white/10">
                          <div
                            className="h-full bg-gradient-to-r from-brand to-brand-violet rounded-full"
                            style={{ width: `${s.level}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </Reveal>

      {/* Certifications Section */}
      <Reveal delay={0.3}>
        <div className="mb-20">
          <h2 className="text-3xl font-bold mb-3">Certifications & Achievements</h2>
          <div className="h-1 w-16 bg-gradient-to-r from-brand to-brand-violet rounded-full mb-12"></div>

          {certs.length === 0 ? (
            <div className="glass rounded-2xl p-12 text-center border border-white/5">
              <p className="text-muted-foreground">
                Certifications coming soon — admin can add them from the dashboard.
              </p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {certs.map((c) => (
                <a
                  key={c.id}
                  href={c.file_url || "#"}
                  target="_blank"
                  rel="noreferrer"
                  className="group glass rounded-2xl p-6 border border-white/5 hover:border-brand/50 transition block"
                >
                  <h4 className="font-semibold text-foreground group-hover:text-brand transition">
                    {c.title}
                  </h4>
                  <p className="text-sm text-muted-foreground mt-2">{c.issuer}</p>
                  {c.issued_at && (
                    <p className="text-xs text-muted-foreground mt-3">
                      {new Date(c.issued_at).toLocaleDateString()}
                    </p>
                  )}
                </a>
              ))}
            </div>
          )}
        </div>
      </Reveal>

      {/* CTA Section */}
      <Reveal delay={0.4}>
        <div className="glass rounded-3xl p-12 border border-white/5 text-center bg-gradient-to-b from-brand/5 to-transparent">
          <h2 className="text-3xl font-bold mb-4">Ready to collaborate?</h2>
          <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
            Let's build something amazing together. I'm available for projects, consulting, and
            partnerships.
          </p>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 rounded-full px-8 py-3 text-sm font-semibold text-primary-foreground bg-gradient-to-r from-brand to-brand-violet hover:shadow-lg hover:shadow-brand/30 transition"
          >
            Start a Project
          </Link>
        </div>
      </Reveal>
    </div>
  );
}
