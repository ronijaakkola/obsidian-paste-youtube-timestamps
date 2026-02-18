import { describe, it, expect } from "vitest";
import { formatSeconds } from "./timestamp";

describe("formatSeconds", () => {
	it("formats seconds under a minute", () => {
		expect(formatSeconds(5)).toBe("0:05");
		expect(formatSeconds(0)).toBe("0:00");
		expect(formatSeconds(59)).toBe("0:59");
	});

	it("formats minutes and seconds", () => {
		expect(formatSeconds(60)).toBe("1:00");
		expect(formatSeconds(61)).toBe("1:01");
		expect(formatSeconds(1355)).toBe("22:35");
		expect(formatSeconds(599)).toBe("9:59");
	});

	it("formats hours, minutes, and seconds", () => {
		expect(formatSeconds(3600)).toBe("1:00:00");
		expect(formatSeconds(3661)).toBe("1:01:01");
		expect(formatSeconds(7384)).toBe("2:03:04");
		expect(formatSeconds(36000)).toBe("10:00:00");
	});
});
