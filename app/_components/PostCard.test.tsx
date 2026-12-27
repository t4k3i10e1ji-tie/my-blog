import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import PostCard from "./PostCard";

const post = {
  id: 1,
  title: "はじめての投稿",
  thumbnailUrl: "https://placehold.jp/800x400.png",
  createdAt: "2023-09-11T09:00:00.000Z",
  categories: ["React"],
  content: "本文です",
};

describe("PostCard", () => {
  it("渡した記事のタイトルと日付が画面に表示される", () => {
    render(<PostCard post={post} />);

    expect(screen.getByText("はじめての投稿")).toBeInTheDocument();
    expect(screen.getByText("2023年9月11日")).toBeInTheDocument();
  });
});