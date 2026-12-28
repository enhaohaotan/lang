import type { Skill } from "@/types";
import type { GeneratedMaterial } from "./schemas";

/** Fixed English samples returned while AI_MODE is not "live". */
const MOCKS: Record<Skill, GeneratedMaterial[]> = {
  reading: [
    {
      genre: "story",
      topic: "travel",
      title: "The Last Seat by the Window",
      summary: "A passenger on a night train trades her seat for a stranger's story.",
      content: {
        text: `Marta always booked the seat by the window. She liked to watch the towns grow smaller and disappear into the dark. But when she reached carriage seven that evening, an old man was already sitting there, holding a paper bag on his knees.

“I’m sorry,” he said before she could speak. “I know it isn’t mine. I only wanted to see the bridge.” He explained that he had helped to build it, forty years ago, and that he had never crossed it at night.

Marta put her suitcase on the shelf and sat down beside him. For an hour they talked about rivers, cold mornings and bad coffee. Then the train slowed, and the bridge appeared, covered in small yellow lights.

The old man said nothing until it was behind them. Then he stood up, gave her the seat and opened the paper bag. “Oranges,” he said. “For the ticket.”`,
      },
    },
    {
      genre: "news",
      topic: "culture",
      title: "Town Opens a Library Without Books",
      summary: "A small town opens a library where people borrow tools instead of books.",
      content: {
        text: `A new library opened on Saturday in the centre of Hallby, but visitors will not find any novels on its shelves. Instead, they can borrow drills, ladders, sewing machines and even a tent.

The idea came from two neighbours who noticed that they owned the same expensive drill and had each used it only once. “Most tools sleep in a cupboard for years,” said Ines Falk, who now runs the library with twelve volunteers.

Members pay a small fee each year and can keep an item for one week. More than two hundred people joined on the first day, and the sewing machines are already reserved until spring.`,
      },
    },
  ],
  listening: [
    {
      genre: "dialogue",
      topic: "travel",
      title: "At the Lost Property Office",
      summary: "A passenger describes the umbrella he left on a bus.",
      content: {
        text: `Clerk: Good morning. What have you lost?
Jonas: An umbrella. I left it on the number twelve bus last night.
Clerk: We have about forty umbrellas from last night. What does yours look like?
Jonas: It’s dark green, with a wooden handle.
Clerk: I have three green ones here. Is there anything else you remember?
Jonas: Yes. There’s a small bite in the handle. From my dog.
Clerk: Ah. Then this must be the one.
Jonas: That’s it! Do I need to pay anything?
Clerk: No, just sign here. And keep it away from the dog.`,
      },
    },
  ],
  speaking: [
    {
      genre: "roleplay",
      topic: "shopping",
      title: "The Lamp That Doesn’t Work",
      summary: "Practise explaining a problem in a shop and politely asking for a solution.",
      content: {
        text: "You bought a desk lamp three days ago. It worked for one evening and then stopped. You are back in the shop, but you cannot find the receipt. Explain the problem and ask for a solution.",
      },
    },
  ],
  writing: [
    {
      genre: "email",
      topic: "home",
      title: "A Letter to Upstairs",
      summary: "Write a polite email to a neighbour about noise and suggest a solution.",
      content: {
        text: "Your upstairs neighbour has started to practise the drums late in the evening. You like them and want to stay on good terms. Write an email of 100 to 140 words that explains the problem and suggests a solution.",
      },
    },
  ],
};

export function mockMaterial(skill: Skill): GeneratedMaterial {
  const options = MOCKS[skill];
  return options[Math.floor(Math.random() * options.length)];
}
