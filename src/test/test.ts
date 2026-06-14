import fs from "fs";
import parser from "../modules/parser.js";

const testFile = fs.readFileSync("/home/sani/programming/schtaskCleaner/testFiles/file.txt", "utf16le");
(async () => {
  console.log(await parser.parseCommandOutput(testFile));
})();