'use client'

import {useRef, useState, type MouseEvent, type RefObject} from 'react'
import type {ImageSource} from '@/lib/content'
import {interfaceText as labels} from '../../../shared/interface'
import {CarouselChevron} from './carousel-chevron'
import {ParkImage} from './park-image'
import {useCarouselSwipe} from './use-carousel-swipe'
import './photo-lightbox.scss'

export function usePhotoLightbox(image: ImageSource) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)
  const alt = typeof image === 'object' && image && !image.decorative ? image.alt : undefined
  return {
    triggerProps: {
      type: 'button' as const,
      'aria-haspopup': 'dialog' as const,
      'aria-label': alt ? `${labels.enlargePhoto}: ${alt}` : labels.enlargePhoto,
      onClick(event: MouseEvent<HTMLButtonElement>) {
        if (!dialogRef.current) return
        // Safari does not focus buttons on click. The dialog restores this focus on close.
        event.currentTarget.focus({preventScroll: true})
        dialogRef.current.showModal()
        setOpen(true)
      },
    },
    lightboxProps: {
      dialogRef,
      image: open ? image : undefined,
      onClose() {
        if (!dialogRef.current?.open) setOpen(false)
      },
    },
  }
}

export function PhotoLightbox({
  dialogRef,
  image,
  caption,
  carousel,
  onClose,
}: {
  dialogRef: RefObject<HTMLDialogElement | null>
  image: ImageSource
  caption?: string
  carousel?: {
    index: number
    count: number
    advance: (direction: -1 | 1) => void
  }
  onClose: () => void
}) {
  const swipe = useCarouselSwipe(carousel?.count ?? 1, (direction) => carousel?.advance(direction))
  return (
    <dialog
      ref={dialogRef}
      className="photo-lightbox"
      aria-label={labels.photoViewer}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close()
      }}
      onKeyDown={(event) => {
        if (!carousel || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return
        event.preventDefault()
        carousel.advance(event.key === 'ArrowLeft' ? -1 : 1)
      }}
    >
      <button
        className="photo-lightbox__close"
        type="button"
        onClick={() => dialogRef.current?.close()}
      >
        {labels.close}
      </button>
      {image && (
        <figure className="photo-lightbox__figure">
          <div className="photo-lightbox__image" {...swipe}>
            <ParkImage
              image={image}
              intrinsicWidth={1440}
              sizes="(max-width: 90rem) 100vw, 90rem"
            />
          </div>
          {caption && <figcaption>{caption}</figcaption>}
        </figure>
      )}
      {carousel && (
        <div className="photo-lightbox__navigation">
          <button
            type="button"
            aria-label={labels.previousPhoto}
            onClick={() => carousel.advance(-1)}
          >
            <CarouselChevron direction="previous" />
          </button>
          <span role="status">
            {carousel.index + 1} / {carousel.count}
          </span>
          <button type="button" aria-label={labels.nextPhoto} onClick={() => carousel.advance(1)}>
            <CarouselChevron direction="next" />
          </button>
        </div>
      )}
    </dialog>
  )
}
