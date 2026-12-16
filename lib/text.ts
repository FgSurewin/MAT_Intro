// "X 夫人(皮埃尔·高特罗夫人)" -> "X 夫人": long titles read better without the bracket.
export function shortTitle(t: string) {
  return t.replace(/\s*[(\uFF08].+[)\uFF09]$/, "");
}
