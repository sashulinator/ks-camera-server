export function collate<A, B>(
  a: A[],
  b: B[],
  checkCollated: (a: A, b: B) => boolean,
): [A | undefined, B | undefined][] {
  const aclone = [...a]
  const bclone = [...b]

  const ret: [A | undefined, B | undefined][] = []

  for (let aindex = 0; aindex < aclone.length; aindex++) {
    const aitem = aclone[aindex]
    let found = false
    for (let bindex = 0; bindex < bclone.length; bindex++) {
      const bitem = bclone[bindex]
      const isCollated = checkCollated(aitem, bitem)

      if (isCollated) {
        ret.push([aitem, bitem])
        aclone.splice(aindex, 1)
        bclone.splice(bindex, 1)
        aindex-- // Переходим к предыдущему индексу, так как массив сократился
        bindex-- // Переходим к предыдущему индексу, так как массив сократился
        found = true
        break
      }
    }
    if (!found) {
      ret.push([aitem, undefined])
    }
  }

  const bRest = bclone.map((b) => [undefined, b] as [A | undefined, B | undefined])

  return [...ret, ...bRest]
}
