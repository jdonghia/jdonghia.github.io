import { SectionLabel } from "@/app/_components/section-label";
import { ArrowLink } from "@/components/ArrowLink";

export function About() {
  return (
    <section className="space-y-7">
      <SectionLabel>About me</SectionLabel>
      <article className="space-y-6">
        <p className="leading-7">
          I'm currently working on the TV app for Claro Música, a music streaming service used by millions across Latin America. Right now,
          I'm working on improving performance and scalability through an event-driven architecture.
        </p>
        <p className="leading-7">
          In the past, I’ve worked at consulting firms and finance companies, adapting technology to solve diverse business needs.
        </p>
        <p className="leading-7">
          On the side, I build side projects to experiment with new ideas and write articles to share my learnings.
        </p>
        <p className="leading-7">I also play the piano. It helps me slow down and stay focused.</p>
        <ArrowLink target="_blank" href="resume.pdf">
          Check out my full resume
        </ArrowLink>
      </article>
    </section>
  );
}
