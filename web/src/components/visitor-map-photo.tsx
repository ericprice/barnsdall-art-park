'use client'

import type {ImageSource} from '@/lib/content'
import {imageAspectRatio} from '@/sanity/image'
import {ParkImage} from './park-image'
import {PhotoLightbox, usePhotoLightbox} from './photo-lightbox'

export function VisitorMapPhoto({image}: {image: NonNullable<ImageSource>}) {
  const {triggerProps, lightboxProps} = usePhotoLightbox(image)
  if (typeof image !== 'string' && !imageAspectRatio(image)) return null
  return (
    <>
      <button className="visitor-map__photo photo-lightbox-trigger" {...triggerProps}>
        <ParkImage
          image={image}
          className="visitor-map__image"
          intrinsicWidth={800}
          priority
          sizes="(max-width: 64rem) 100vw, 64rem"
        />
      </button>
      <PhotoLightbox {...lightboxProps} />
    </>
  )
}
