export default class parser {
  private static readonly parserRegex = /^(?:(?<info>INFORMATION:.+)|(?<name>.+?)\s+(?<timestamp>\d{2}\.\d{2}\.\d{4}\s\d{2}:\d{2}:\d{2}|Nicht zutreffend)\s+(?<status>\S+))\s*$/;
  private static splitCommandOutput(commandOutput: string): string[] {
    return commandOutput.split("\r\n\r\n");
  }

  private static splitCommandBlock(commandBlock: string): string[] {
    return commandBlock.split("\n");
  }

  private static async filterLineManipulation(
    commandBlock: string[],
  ): Promise<string[]> {
    const map = commandBlock.map((row, idx) => {
      row = row.replace("\r", "");
      commandBlock[idx] = row;
    });
    await Promise.all(map);
    return commandBlock;
  }

  private static async parseLine(blockLine: string): Promise<{
    name: string;
    timestamp: string | null;
    status: string;
  } | null> {
    const match = blockLine.match(this.parserRegex);
    if (!match || !match.groups) return null;
    
    // Return null for INFORMATION lines
    if (match.groups.info) return null;
    
    // Return null if name is not captured (shouldn't happen, but be safe)
    if (!match.groups.name) return null;

    return {
      name: match.groups.name.trim(),
      timestamp:
        match.groups.timestamp === "Nicht zutreffend"
          ? null
          : match.groups.timestamp,
      status: match.groups.status.trim(),
    };
  }

  private static async parseCommandBlock(commandBlock: string): Promise<{
    [key: string]: { name: string; timestamp: string | null; status: string }[];
  }> {
    let convertedCommandBlock: string[] = this.splitCommandBlock(commandBlock);
    convertedCommandBlock = await this.filterLineManipulation(
      convertedCommandBlock,
    );
    // Only shift if first line is empty, not if it contains "Ordner:"
    if (convertedCommandBlock[0].trim() === "") {
      convertedCommandBlock.shift();
    }

    const returnJson: {
      [key: string]: {
        name: string;
        timestamp: string | null;
        status: string;
      }[];
    } = {};
    let dir = "";

    const maping = convertedCommandBlock.map(async (row, idx) => {
      switch (idx) {
        case 0:
          dir = row.split(": ")[1];
          returnJson[dir] = [];
          break;
        case 1:
        case 2:
          break;
        default: {
          const parsedLine = await this.parseLine(row);
          if (parsedLine) {
            returnJson[dir].push(parsedLine);
          }
          break;
        }
      }
    });
    await Promise.all(maping);
    return returnJson;
  }
  public static async parseCommandOutput(commandOutput: string): Promise<{
    [key: string]: { name: string; timestamp: string | null; status: string }[];
  }> {
    const commandBlocks = this.splitCommandOutput(commandOutput);
    console.log(commandBlocks[1]);
    const parsedBlocks = await Promise.all(
      commandBlocks.map((block) => this.parseCommandBlock(block))
    );
    return Object.assign({}, ...parsedBlocks);
  }
}
