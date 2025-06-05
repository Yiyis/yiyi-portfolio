declare module 'hover-effect' {
  export default class HoverEffect {
    constructor(options: {
      parent: HTMLElement
      image1: string
      image2: string
      displacementImage: string
      intensity1?: number
      intensity2?: number
      angle1?: number
      angle2?: number
      hover?: boolean
      intensity?: number
      imagesRatio?: number
    })
    previous(): void
    next(): void
  }
} 