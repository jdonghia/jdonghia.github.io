import Codepen from "@/components/Codepen";
import Mermaid from "@/components/Mermaid";
import ReactPlayground from "@/components/ReactPlayground";
import { cn } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import { ComponentPropsWithoutRef } from "react";
import { highlight } from "sugar-high";

type HeadingProps = ComponentPropsWithoutRef<"h1">;
type ParagraphProps = ComponentPropsWithoutRef<"p">;
type ListProps = ComponentPropsWithoutRef<"ul">;
type OrderedListProps = ComponentPropsWithoutRef<"ol">;
type ListItemProps = ComponentPropsWithoutRef<"li">;
type AnchorProps = ComponentPropsWithoutRef<"a">;
type BlockquoteProps = ComponentPropsWithoutRef<"blockquote">;
type ImageProps = ComponentPropsWithoutRef<typeof Image>;

export const components = {
  h1: ({ className, ...props }: HeadingProps) => (
    <h1
      {...props}
      className={cn("text-black dark:text-seasalt scroll-m-20 text-5xl font-extrabold tracking-tight text-balance", className)}
    />
  ),

  h2: ({ className, ...props }: HeadingProps) => (
    <h2
      {...props}
      className={cn(
        "text-eerie-black dark:border-cadet-gray dark:text-seasalt mt-16 scroll-m-20 pb-2 text-3xl font-semibold tracking-tight",
        className,
      )}
    />
  ),

  h3: ({ className, ...props }: HeadingProps) => (
    <h3
      {...props}
      className={cn("text-eerie-black dark:text-seasalt mt-16 scroll-m-20 text-2xl font-semibold tracking-tight", className)}
    />
  ),

  h4: ({ className, ...props }: HeadingProps) => (
    <h4 {...props} className={cn("dark:text-seasalt text-eerie-black mt-16 scroll-m-20 text-xl font-semibold tracking-tight", className)} />
  ),

  h5: ({ className, ...props }: HeadingProps) => (
    <h5 {...props} className={cn("dark:text-seasalt text-eerie-black mt-16 scroll-m-20 text-lg font-semibold tracking-tight", className)} />
  ),

  p: ({ className, ...props }: ParagraphProps) => <p {...props} className={cn("my-6 leading-7", className)} />,

  ul: ({ className, ...props }: ListProps) => <ul {...props} className={cn("my-6 ml-6 list-disc [&>li]:mt-2", className)} />,

  ol: ({ className, ...props }: OrderedListProps) => <ol {...props} className={cn("my-6 ml-6 list-decimal [&>li]:mt-2", className)} />,

  b: (props: ComponentPropsWithoutRef<"b">) => <b className="font-medium text-eerie-black dark:text-seasalt" {...props} />,
  li: (props: ListItemProps) => <li className="pl-1" {...props} />,
  em: (props: ComponentPropsWithoutRef<"em">) => <em className="font-medium" {...props} />,
  strong: (props: ComponentPropsWithoutRef<"strong">) => (
    <strong className="font-medium text-eerie-black dark:text-seasalt" {...props} />
  ),
  a: ({ href, children, ...props }: AnchorProps) => {
    const className =
      "text-eerie-black underline dark:text-seasalt hover:dark:text-sea-green hover:text-sea-green dark:underline dark:underline-offset-2";
    if (href?.startsWith("/")) {
      return (
        <Link href={href} className={className} {...props}>
          {children}
        </Link>
      );
    }
    if (href?.startsWith("#")) {
      return (
        <a href={href} className={className} {...props}>
          {children}
        </a>
      );
    }
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className} {...props}>
        {children}
      </a>
    );
  },
  pre: ({ className, ...props }: ComponentPropsWithoutRef<"pre">) => {
    const children: any = props.children as React.ReactElement;
    const language = children.props.className?.replace(/language-/, "") ?? "";

    if (language === "mermaid" && typeof children.props.children === "string") {
      return <Mermaid chart={children.props.children} />;
    }

    return (
      <div className="my-6">
        <pre
          {...props}
          className={cn(
            !language && "leading-4",
            "p-6 font-jet-brains-mono rounded-md overflow-x-auto border bg-[#f6f8fa] border-[#d1d9e0] text-[#1f2328] dark:bg-jet dark:border-transparent dark:text-[#c9d1d9]",
            className,
          )}
        />
      </div>
    );
  },
  code: ({ children, className, ...props }: ComponentPropsWithoutRef<"code">) => {
    const language = className?.replace(/language-/, "") ?? "";
    if (language && typeof children === "string" && children.length > 0) {
      const codeHTML = highlight(children);
      return <code className={cn("font-jet-brains-mono", className)} dangerouslySetInnerHTML={{ __html: codeHTML }} {...props} />;
    }
    return (
      <code className={cn("font-jet-brains-mono", className)} {...props}>
        {children}
      </code>
    );
  },
  img: ({ className, alt, ...props }: ImageProps) => {
    const resolvedSrc =
      typeof props.src === "string" ? props.src : "default" in props.src ? props.src.default.src : props.src.src;
    const isGif = /\.gif(\?.*)?$/i.test(resolvedSrc);
    const isJpeg = /\.jpe?g(\?.*)?$/i.test(resolvedSrc);

    const aspectClass = isGif ? "aspect-[16/9]" : "aspect-[3/2]";

    return (
      <span className="block my-16">
        <span
          className={cn(
            "relative block mx-auto",
            aspectClass,
            isGif ? "w-10/12 max-w-[360px]" : "w-11/12 max-w-[560px]",
            isJpeg && "border border-light-sea-green",
          )}
        >
          <Image fill sizes="(max-width: 560px) 100vw, 560px" alt={alt ?? ""} className={cn("", className)} {...props} />
        </span>
        {alt && <span className="text-center text-sm mt-3 block">{alt}</span>}
      </span>
    );
  },
  blockquote: (props: BlockquoteProps) => (
    <blockquote className="ml-[0.075em] border-l-3 border-gray-300 pl-4 text-gray-700 dark:border-zinc-600 dark:text-zinc-300" {...props} />
  ),
  table: (props: ComponentPropsWithoutRef<"table">) => (
    <div className=" w-full overflow-x-auto my-6">
      <table {...props} className={cn("w-full text-nowrap", props.className)} />
    </div>
  ),
  tr: (props: ComponentPropsWithoutRef<"tr">) => <tr {...props} className={cn("border-b border-gray", props.className)} />,
  th: (props: ComponentPropsWithoutRef<"th">) => <th {...props} className={cn("p-2 text-left", props.className)} />,
  td: (props: ComponentPropsWithoutRef<"td">) => <td {...props} className={cn("p-2 text-sm", props.className)} />,
  Codepen,
  Mermaid,
  ReactPlayground,
};
