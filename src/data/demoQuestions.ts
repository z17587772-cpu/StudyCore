import type { Question } from "../domain/question";

export const demoQuestions: Question[] = [
  {
    id: "phy-001", subject: "物理", chapter: "力的合成与平衡", title: "共点力平衡",
    stem: "物体在三个共点力作用下处于平衡状态。若其中两个力的合力大小为 10 N，则第三个力的大小为多少？",
    type: "single_choice",
    options: [
      { id: "A", label: "A", content: "5 N" },
      { id: "B", label: "B", content: "10 N" },
      { id: "C", label: "C", content: "15 N" },
      { id: "D", label: "D", content: "20 N" },
    ],
    answer: ["B"], explanation: "物体处于平衡状态，合力为零。第三个力必须与另外两个力的合力大小相等、方向相反，因此大小为 10 N。",
    difficulty: "中档", source: { kind: "demo", label: "原型示例" },
  },
  {
    id: "chem-001", subject: "化学", chapter: "氧化还原反应", title: "电子转移判断",
    stem: "某元素的化合价由 +7 价降低到 +2 价，则该元素发生了什么变化？",
    type: "single_choice",
    options: [
      { id: "A", label: "A", content: "失去 5 个电子" },
      { id: "B", label: "B", content: "得到 5 个电子" },
      { id: "C", label: "C", content: "失去 2 个电子" },
      { id: "D", label: "D", content: "得到 2 个电子" },
    ],
    answer: ["B"], explanation: "化合价降低，说明该元素得到电子。化合价降低了 5，因此每个该元素原子得到 5 个电子。",
    difficulty: "基础", source: { kind: "demo", label: "原型示例" },
  },
];