'use client'

import {useState, type CSSProperties} from 'react'
import type {ImageSource} from '@/lib/content'
import {interfaceText as labels} from '../../../shared/interface'
import {imageAspectRatio} from '@/sanity/image'
import type {OrganizationTheme} from '../../../shared/organizations'
import {ParkImage} from './park-image'
import {CarouselChevron} from './carousel-chevron'
import {PhotoLightbox, usePhotoLightbox} from './photo-lightbox'
import {useCarouselSwipe} from './use-carousel-swipe'

export function StoryGallery({
  images,
  orgTheme,
  showCaption,
}: {
  images: NonNullable<ImageSource>[]
  orgTheme?: OrganizationTheme
  showCaption: boolean
}) {
  const [position, setPosition] = useState(0)
  const slides = images.flatMap((image) => {
    const ratio = imageAspectRatio(image)
    return ratio || (typeof image === 'string' && image) ? [{image, ratio}] : []
  })
  const count = slides.length
  function advance(direction: -1 | 1) {
    if (count < 2) return
    setPosition((value) => (Math.min(value, count - 1) + direction + count) % count)
  }
  const swipe = useCarouselSwipe(count, advance)
  const index = Math.min(position, count - 1)
  const {image, ratio} = slides[index] ?? {}
  const {triggerProps, lightboxProps} = usePhotoLightbox(image)
  if (!image) return null
  const caption = showCaption && typeof image !== 'string' ? image.caption : undefined
  return (
    <>
      <figure
        className="story-gallery"
        style={ratio ? ({'--story-image-ratio': ratio} as CSSProperties) : undefined}
        {...swipe}
      >
        <div className="story-gallery__frame">
          <button className="story-gallery__photo photo-lightbox-trigger" {...triggerProps}>
            <ParkImage
              orgTheme={orgTheme}
              image={image}
              priority
              sizes="(max-width: 44rem) 90vw, (max-width: 64rem) 66vw, 42rem"
            />
          </button>
          {count > 1 && (
            <div
              className="story-gallery__buttons"
              style={
                orgTheme && ({color: orgTheme.dark, '--hover-color': 'var(--ink)'} as CSSProperties)
              }
            >
              <button type="button" aria-label={labels.previousPhoto} onClick={() => advance(-1)}>
                <CarouselChevron direction="previous" />
              </button>
              <button type="button" aria-label={labels.nextPhoto} onClick={() => advance(1)}>
                <CarouselChevron direction="next" />
              </button>
            </div>
          )}
        </div>
        {caption && <figcaption>{caption}</figcaption>}
      </figure>
      <PhotoLightbox
        {...lightboxProps}
        caption={caption}
        carousel={count > 1 ? {index, count, advance} : undefined}
      />
    </>
  )
}
