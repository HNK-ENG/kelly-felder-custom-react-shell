import womenImage from '../assets/category/women.avif'
import menImage from '../assets/category/men.avif'
import kidsImage from '../assets/category/kids.avif'

export type CategoryTileData = {
  name: string
  image: string
  focalPosition: string
}

export const categoryTiles: CategoryTileData[] = [
  { name: 'Damen', image: womenImage, focalPosition: 'center 20%' },
  { name: 'Herren', image: menImage, focalPosition: 'center 18%' },
  { name: 'Kinder', image: kidsImage, focalPosition: 'center 25%' },
]
