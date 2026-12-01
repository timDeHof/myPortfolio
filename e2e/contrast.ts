/**
 * The WCAG contrast ratio of an element's text. Its background is drawn over
 * the background of its closest `backdrop` ancestor, as the page draws it.
 *
 * Pass this to `locator.evaluate()`. It runs in the page, so it can't use
 * anything outside its own body.
 */
export function contrastRatio(element: Element, backdrop: string): number {
  const pixel = (...colors: string[]): number[] => {
    const context = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d")!;
    for (const color of colors) {
      context.fillStyle = color;
      context.fillRect(0, 0, 1, 1);
    }
    return [...context.getImageData(0, 0, 1, 1).data.slice(0, 3)];
  };
  const luminance = (rgb: number[]): number => rgb
    .map(value => value / 255)
    .map(value => (value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4))
    .reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0);

  const text = luminance(pixel(getComputedStyle(element).color));
  const background = luminance(pixel(getComputedStyle(element.closest(backdrop)!).backgroundColor, getComputedStyle(element).backgroundColor));
  return (Math.max(text, background) + 0.05) / (Math.min(text, background) + 0.05);
}
