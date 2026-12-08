/* Adapted from Loading UI. Copyright (c) 2026 Bartosz Zagrodzki.
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */
import { cn } from "./utils";

export function BouncingDots({ className, dots = 3 }: { className?: string; dots?: number }) {
  return (
    <span aria-hidden="true" data-slot="bouncing-dots" className={cn("inline-flex w-7 items-center gap-[12%]", className)}>
      {Array.from({ length: dots }, (_, index) => (
        <span
          key={index}
          className="aspect-square grow rounded-full bg-current motion-safe:animate-[loading-ui-bouncing-dots_var(--duration,1.4s)_ease-in-out_infinite]"
          style={{ animationDelay: `calc(var(--delay, 0.2s) * ${index})` }}
        />
      ))}
    </span>
  );
}
