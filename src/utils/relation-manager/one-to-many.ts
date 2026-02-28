export interface HasId {
  id: string | number
}

export class OneToMany<T extends HasId, U extends HasId> {
  // Связь: ID первого -> массив вторых объектов
  private oneToMany = new Map<T['id'], U[]>()
  // Связь: ID второго -> первый объект
  private manyToOne = new Map<U['id'], T>()

  /**
   * Устанавливает связь между объектами
   */
  public link(parent: T, child: U): void {
    if (!this.oneToMany.has(parent.id)) {
      this.oneToMany.set(parent.id, [])
    }

    this.oneToMany.get(parent.id)!.push(child)
    this.manyToOne.set(child.id, parent)
  }

  /**
   * Разрывает связь по ID второго (дочернего) объекта
   */
  public unlink(childId: U['id']): void {
    const parent = this.manyToOne.get(childId)

    if (parent) {
      // 1. Удаляем из списка "многие" у родителя
      const siblings = this.oneToMany.get(parent.id)
      if (siblings) {
        const filtered = siblings.filter((child) => child.id !== childId)

        if (filtered.length === 0) {
          this.oneToMany.delete(parent.id)
        } else {
          this.oneToMany.set(parent.id, filtered)
        }
      }

      // 2. Удаляем прямую связь дочернего объекта
      this.manyToOne.delete(childId)
    }
  }

  /**
   * Получить все вторые объекты по ID первого
   */
  public getChildren(parentId: T['id']): U[] {
    return this.oneToMany.get(parentId) ?? []
  }

  /**
   * Получить первый объект по ID второго
   */
  public getParent(childId: U['id']): T | undefined {
    return this.manyToOne.get(childId)
  }
}
