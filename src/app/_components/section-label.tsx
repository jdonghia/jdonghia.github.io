interface SectionLabelProps {
  children: React.ReactNode;
}

export function SectionLabel({ children }: SectionLabelProps) {
  return (
    <h2 className="text-eerie-black dark:text-seasalt font-inter-tight text-xl font-bold">
      {children}
    </h2>
  );
}
