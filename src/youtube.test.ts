import { describe, it, expect } from "vitest";
import { extractTimestamp } from "./youtube";

describe("extractTimestamp", () => {
	it("returns null for non-YouTube URLs", () => {
		expect(extractTimestamp("https://example.com")).toBeNull();
		expect(extractTimestamp("not a url")).toBeNull();
		expect(extractTimestamp("")).toBeNull();
	});

	it("returns null for YouTube URLs without timestamp", () => {
		expect(extractTimestamp("https://youtu.be/XwPdOJekh38")).toBeNull();
		expect(extractTimestamp("https://www.youtube.com/watch?v=XwPdOJekh38")).toBeNull();
	});

	it("extracts timestamp from youtu.be short links", () => {
		expect(extractTimestamp("https://youtu.be/XwPdOJekh38?t=1355")).toBe(1355);
	});

	it("extracts timestamp from youtube.com links", () => {
		expect(extractTimestamp("https://www.youtube.com/watch?v=XwPdOJekh38&t=1355")).toBe(1355);
		expect(extractTimestamp("https://youtube.com/watch?v=XwPdOJekh38&t=1355")).toBe(1355);
	});

	it("handles t= in different positions in query string", () => {
		expect(extractTimestamp("https://www.youtube.com/watch?t=100&v=XwPdOJekh38")).toBe(100);
	});

	it("returns null for multi-line or padded input", () => {
		expect(extractTimestamp("https://youtu.be/XwPdOJekh38?t=1355\nextra")).toBeNull();
		expect(extractTimestamp("text https://youtu.be/XwPdOJekh38?t=1355")).toBeNull();
	});

	it("handles http and https", () => {
		expect(extractTimestamp("http://youtu.be/XwPdOJekh38?t=60")).toBe(60);
	});
});
