import * as path from "path";
import * as fs from "fs";
import { fileURLToPath } from "url";
import matter from "gray-matter";

export default () => {
    function readFrontMatter(file: string, parentDir: string) {
        return matter(fs.readFileSync(path.join(parentDir, file), "utf-8"));
    }

    function folderDir(name: string): string {
        // @ts-expect-error: import.meta is supported
        const dirname = path.dirname(fileURLToPath(import.meta.url));
        return path.resolve(dirname, `../../../blog/${name}`);
    }

    return { folderDir, readFrontMatter };
};
