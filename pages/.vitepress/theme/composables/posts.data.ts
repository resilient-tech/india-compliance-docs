import * as path from "path";
import * as fs from "fs";
import useBlogFile from "./useBlogFile.ts";

const { folderDir, readFrontMatter } = useBlogFile();

const dir = folderDir("posts");

export interface Post {
    title: string;
    author: string;
    url: string;
    category: string;
    date: {
        time: number;
        iso: string;
        text: string;
    };
    minutes: number;
    data: Record<string, any>;
}

declare const data: Post[];
export { data };

async function load(): Promise<Post[]> {
    return fs
        .readdirSync(dir)
        .filter((file) => file.endsWith(".md"))
        .map(getPost)
        .sort((a, b) => b.date.time - a.date.time);
}

export default {
    watch: path.join(dir, "*.md"),
    load,
};

function getPost(file: string): Post {
    const { data, content } = readFrontMatter(file, dir);

    return {
        title: data.title,
        author: data.author || "Unknown",
        url: `/blog/posts/${file.replace(/\.md$/, "")}`,
        category: data.category || "Article",
        date: formatDate(data.date),
        minutes: readingMinutes(content),
        data,
    };
}

// Formatted at build time as an absolute date, so it never goes stale.
const dateFormat = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
});

function formatDate(date: string | Date): Post["date"] {
    if (!(date instanceof Date)) date = new Date(date);

    // Noon UTC keeps the calendar day the same in every time zone.
    date.setUTCHours(12);

    return {
        time: +date,
        iso: date.toISOString().slice(0, 10),
        // en-IN writes September as "Sept"; three letters keep every month the same width.
        text: dateFormat
            .formatToParts(date)
            .map(({ type, value }) => (type === "month" ? value.slice(0, 3) : value))
            .join(""),
    };
}

function readingMinutes(markdown: string): number {
    const words = markdown
        .replace(/<[^>]+>/g, " ")
        .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
        .split(/\s+/)
        .filter((word) => /\w/.test(word)).length;
    return Math.max(1, Math.round(words / 200));
}
