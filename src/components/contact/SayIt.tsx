"use client";
import { useRef } from "react";
import { limits } from "@/lib/lead";
import { openTalk } from "@/lib/ui";
import { Roll } from "@/components/ui/Roll";

/** The field on the Contact opening. The wall above builds what is typed. The button carries it into the form. */
export function SayIt() {
  const field = useRef<HTMLInputElement>(null);
  return (
    <form
      className="sayit"
      onSubmit={(e) => {
        e.preventDefault();
        const note = field.current!.value.trim();
        if (note) openTalk({ view: "form", note });
        else field.current!.focus();
      }}
    >
      <label htmlFor="sayit">Type it here and watch it being built</label>
      <div className="sayit-row">
        <input
          ref={field}
          id="sayit"
          type="text"
          maxLength={Math.min(200, limits.message)}
          autoComplete="off"
          enterKeyHint="send"
          placeholder="I need a website"
        />
        <button type="submit" className="btn btn-main">
          <Roll>Send it to us</Roll>
        </button>
      </div>
    </form>
  );
}
