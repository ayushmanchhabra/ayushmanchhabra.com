import { Children, isValidElement, type ReactElement, type ReactNode } from "react";

/** Flatten react-markdown's nested code children into plain text. */
function toText(node: ReactNode): string {
    if (typeof node === "string") return node;
    if (Array.isArray(node)) return node.map(toText).join("");
    if (isValidElement(node)) {
        return toText((node.props as { children?: ReactNode }).children);
    }
    return "";
}

const SHELL = new Set(["shell", "sh", "bash", "zsh", "console"]);
const PROMPT = /^(┌──\()(.+?)(\)-\[)(.*?)(\].*)$/; // ┌──(kali㉿kali)-[~]
const CMD = /^(└─[$#])(.*)$/; //                       └─$ nmap ...

/** One line of a shell block, with the Kali prompt coloured. */
function Line({ text }: { text: string }) {
    const p = text.match(PROMPT);
    if (p) {
        return (
            <span className="block">
                <span className="text-slate-400">{p[1]}</span>
                <span className="font-semibold text-sky-400">{p[2]}</span>
                <span className="text-slate-400">{p[3]}</span>
                <span className="font-semibold text-sky-300">{p[4]}</span>
                <span className="text-slate-400">{p[5]}</span>
            </span>
        );
    }
    const c = text.match(CMD);
    if (c) {
        return (
            <span className="block">
                <span className="text-slate-400">{c[1]}</span>
                <span className="text-slate-100">{c[2]}</span>
            </span>
        );
    }
    return <span className="block text-slate-300">{text || "\u00A0"}</span>;
}

/** Replaces the default <pre> for fenced code blocks. */
export default function CodeBlock({ children }: { children?: ReactNode }) {
    const child = Children.toArray(children).find(isValidElement) as
        | ReactElement<{ className?: string; children?: ReactNode }>
        | undefined;

    const lang = /language-(\w+)/.exec(child?.props.className ?? "")?.[1] ?? "";
    const code = toText(child?.props.children).replace(/\n$/, "");
    const isShell = SHELL.has(lang);
    const lines = code.split("\n");

    return (
        <div className="my-4 overflow-hidden rounded-lg border border-[#2b2d3a] bg-[#0c0c14] shadow-lg">
            <div className="flex items-center gap-2 border-b border-[#2b2d3a] bg-[#20212b] px-3 py-2">
                <span className="h-3 w-3 rounded-full bg-[#ff5f56]" />
                <span className="h-3 w-3 rounded-full bg-[#ffbd2e]" />
                <span className="h-3 w-3 rounded-full bg-[#27c93f]" />
                {isShell ? (
                    <span className="mr-[46px] flex-1 text-center font-mono text-xs text-[#9aa0b4]">
                        kali@kali: ~
                    </span>
                ) : (
                    <span className="flex-1 pl-1 font-mono text-[0.72rem] font-semibold uppercase tracking-wider text-[#9aa0b4]">
                        {lang || "code"}
                    </span>
                )}
            </div>
            <pre className="overflow-x-auto px-4 py-3.5">
                <code className="block whitespace-pre font-mono text-[13px] leading-relaxed">
                    {isShell ? (
                        lines.map((line, i) => <Line key={i} text={line} />)
                    ) : (
                        <span className="text-slate-200">{code}</span>
                    )}
                </code>
            </pre>
        </div>
    );
}
