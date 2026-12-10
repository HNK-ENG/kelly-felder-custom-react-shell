type CategoryTileProps = {
  label: string
  image: string
  focalPosition: string
}

export default function CategoryTile({
  label,
  image,
  focalPosition,
}: CategoryTileProps) {
  return (
    <div className="group relative block h-[65vh] max-h-190 min-h-105 w-full overflow-hidden bg-background-alt">
      <img
        src={image}
        alt={label}
        style={{ objectPosition: focalPosition }}
        className="h-full w-full object-cover grayscale-8 sepia-10 contrast-97 brightness-103 saturate-92 transition-transform duration-700 ease-out group-hover:scale-[1.04]"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 from-black/60 via-black/10 to-transparent" />
      <div className="absolute bottom-8 left-6 sm:bottom-10 sm:left-10">
        <h1 className="font-serif text-4xl tracking-wide text-white uppercase">
          {label}
        </h1>
      </div>
    </div>
  )
}
