'use client'

import type { ReactNode, Ref } from 'react'
import type * as Leaflet from 'leaflet'
import { createPortal } from 'react-dom'
import {
  createContext,
  useContext,
  useEffect,
  useEffectEvent,
  useImperativeHandle,
  useRef,
  useState,
} from 'react'
import './map.css'
import { Loader2, Locate, Maximize, Minus, Plus, X } from 'lucide-react'
import { cn } from '@/lib/utils/utils'
import { MAP_TILES_PATH } from '@/lib/utils/mapTilesPath'
import { clientEnv } from '@/lib/env/clientEnv'

// Check document class for theme (works with next-themes, etc.)
function getDocumentTheme(): Theme | null {
  if (typeof document === 'undefined') return null
  if (document.documentElement.classList.contains('dark')) return 'dark'
  if (document.documentElement.classList.contains('light')) return 'light'
  // The site is light until the visitor chooses a theme, whatever the system uses.
  if (document.documentElement.classList.contains('system')) return 'light'
  return null
}

// Get system preference
function getSystemTheme(): Theme {
  if (typeof window === 'undefined') return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function useResolvedTheme(themeProp?: 'light' | 'dark'): 'light' | 'dark' {
  const [detectedTheme, setDetectedTheme] = useState<'light' | 'dark'>(
    () => getDocumentTheme() ?? getSystemTheme(),
  )

  useEffect(() => {
    if (themeProp) return // Skip detection if theme is provided via prop

    // Watch for document class changes (e.g., next-themes toggling dark class)
    const observer = new MutationObserver(() => {
      const docTheme = getDocumentTheme()
      if (docTheme) {
        setDetectedTheme(docTheme)
      }
    })
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    })

    // Also watch for system preference changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleSystemChange = (e: MediaQueryListEvent) => {
      // Only use system preference if no document class is set
      if (!getDocumentTheme()) {
        setDetectedTheme(e.matches ? 'dark' : 'light')
      }
    }
    mediaQuery.addEventListener('change', handleSystemChange)

    return () => {
      observer.disconnect()
      mediaQuery.removeEventListener('change', handleSystemChange)
    }
  }, [themeProp])

  return themeProp ?? detectedTheme
}

type MapContextValue = {
  /** Leaflet needs a browser, so it is loaded with the map and never imported directly. */
  L: typeof Leaflet
  map: Leaflet.Map
}

const MapContext = createContext<MapContextValue | null>(null)

function useMap() {
  const context = useContext(MapContext)
  if (!context) {
    throw new Error('useMap must be used within a Map component')
  }
  return context
}

// Visible to everyone, so the key is locked to the domain in the Carto dashboard.
const key = clientEnv.VITE_CARTO_KEY ? `?key=${encodeURIComponent(clientEnv.VITE_CARTO_KEY)}` : ''

const tileUrls = {
  dark: `https://basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}{r}.png${key}`,
  light: `https://basemaps.cartocdn.com/rastertiles/light_all/{z}/{x}/{y}{r}.png${key}`,
}

const attribution =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'

type Theme = 'light' | 'dark'

/** Longitude first, as in GeoJSON. Leaflet has latitude first. */
type LngLat = [number, number]
/** The south-western and north-eastern corners. */
type Bounds = [LngLat, LngLat]

type FitBoundsOptions = {
  /** Pixels to keep free along each edge */
  padding?: number
  maxZoom?: number
}

const toLatLng = ([lng, lat]: LngLat): Leaflet.LatLngTuple => [lat, lng]
const toLatLngBounds = ([sw, ne]: Bounds): Leaflet.LatLngBoundsLiteral => [
  toLatLng(sw),
  toLatLng(ne),
]
const toLeafletOptions = ({
  padding = 0,
  maxZoom,
}: FitBoundsOptions): Leaflet.FitBoundsOptions => ({
  padding: [padding, padding],
  maxZoom,
})

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

type MapRef = {
  /** Moves the map to show the bounds. The duration is in milliseconds. */
  fitBounds: (bounds: Bounds, options?: FitBoundsOptions & { duration?: number }) => void
}

type MapProps = {
  children?: ReactNode
  ref?: Ref<MapRef>
  /** Theme for the map. If not provided, it follows the theme of the site. */
  theme?: Theme
  /** What the map shows at the start. Takes precedence over center and zoom. */
  bounds?: Bounds
  fitBoundsOptions?: FitBoundsOptions
  center?: LngLat
  zoom?: number
}

const DefaultLoader = () => (
  <div className="absolute inset-0 flex items-center justify-center">
    <div className="flex gap-1">
      <span className="size-1.5 animate-pulse rounded-full bg-muted-foreground/60" />
      <span className="size-1.5 animate-pulse rounded-full bg-muted-foreground/60 [animation-delay:150ms]" />
      <span className="size-1.5 animate-pulse rounded-full bg-muted-foreground/60 [animation-delay:300ms]" />
    </div>
  </div>
)

function Map({
  children,
  ref,
  theme: themeProp,
  bounds,
  fitBoundsOptions = {},
  center = [0, 0],
  zoom = 1,
}: MapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [context, setContext] = useState<MapContextValue | null>(null)
  const [isLoaded, setIsLoaded] = useState(false)
  const [error, setError] = useState<unknown>(null)
  const hasReported = useRef(false)
  const resolvedTheme = useResolvedTheme(themeProp)

  useImperativeHandle(
    ref,
    () => ({
      fitBounds: (newBounds, { duration = 500, ...options } = {}) => {
        const leafletOptions = toLeafletOptions(options)
        if (prefersReducedMotion()) {
          context?.map.fitBounds(toLatLngBounds(newBounds), { ...leafletOptions, animate: false })
        } else {
          context?.map.flyToBounds(toLatLngBounds(newBounds), {
            ...leafletOptions,
            duration: duration / 1000,
          })
        }
      },
    }),
    [context],
  )

  const createMap = useEffectEvent((L: typeof Leaflet, container: HTMLDivElement) => {
    const map = L.map(container, {
      zoomControl: false,
      // Half steps fit the teams closer than whole ones.
      zoomSnap: 0.5,
      minZoom: 1,
      zoomAnimation: !prefersReducedMotion(),
    })
    if (bounds) map.fitBounds(toLatLngBounds(bounds), toLeafletOptions(fitBoundsOptions))
    else map.setView(toLatLng(center), zoom)
    return map
  })

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let isRemoved = false
    let map: Leaflet.Map | undefined
    // Leaflet only notices when the window is resized, not the container.
    const observer = new ResizeObserver(() => map?.invalidateSize())

    import('leaflet')
      .then((L) => {
        if (isRemoved) return
        map = createMap(L, container)
        observer.observe(container)
        setContext({ L, map })
      })
      .catch((reason: unknown) => {
        if (!isRemoved) setError(reason)
      })

    return () => {
      isRemoved = true
      observer.disconnect()
      map?.remove()
      setContext(null)
      setIsLoaded(false)
    }
  }, [])

  useEffect(() => {
    if (!context) return

    const tiles = context.L.tileLayer(tileUrls[resolvedTheme], {
      attribution,
      maxZoom: 20,
      noWrap: true,
    })
    tiles.once('load', () => setIsLoaded(true))
    tiles.once('tileload', () => {
      if (hasReported.current) return
      hasReported.current = true
      navigator.sendBeacon(MAP_TILES_PATH)
    })
    tiles.addTo(context.map)

    return () => {
      tiles.remove()
    }
  }, [context, resolvedTheme])

  // Lets the error boundary of the page show it.
  if (error) throw error

  return (
    // Leaflet uses high z-indexes, which are kept inside the map.
    <div className="relative isolate h-full w-full">
      <div ref={containerRef} className="z-0 h-full w-full" />
      {!isLoaded && <DefaultLoader />}
      {context && <MapContext value={context}>{children}</MapContext>}
    </div>
  )
}

type MarkerContextValue = {
  marker: Leaflet.Marker
  /** What the marker looks like is rendered here. */
  element: HTMLElement
}

const MarkerContext = createContext<MarkerContextValue | null>(null)

function useMarkerContext() {
  const context = useContext(MarkerContext)
  if (!context) {
    throw new Error('Marker components must be used within MapMarker')
  }
  return context
}

type MapMarkerProps = {
  /** Longitude coordinate for marker position */
  longitude: number
  /** Latitude coordinate for marker position */
  latitude: number
  /** Marker subcomponents (MarkerContent, MarkerPopup, MarkerTooltip, MarkerLabel) */
  children: ReactNode
  /** Name of the marker for screen readers */
  label?: string
  draggable?: boolean
  /** Callback when marker is clicked */
  onClick?: (e: MouseEvent) => void
  /** Callback when mouse enters marker */
  onMouseEnter?: (e: MouseEvent) => void
  /** Callback when mouse leaves marker */
  onMouseLeave?: (e: MouseEvent) => void
  /** Callback when marker drag starts (requires draggable: true) */
  onDragStart?: (lngLat: { lng: number; lat: number }) => void
  /** Callback during marker drag (requires draggable: true) */
  onDrag?: (lngLat: { lng: number; lat: number }) => void
  /** Callback when marker drag ends (requires draggable: true) */
  onDragEnd?: (lngLat: { lng: number; lat: number }) => void
}

function MapMarker({
  longitude,
  latitude,
  children,
  label,
  draggable = false,
  onClick,
  onMouseEnter,
  onMouseLeave,
  onDragStart,
  onDrag,
  onDragEnd,
}: MapMarkerProps) {
  const { L, map } = useMap()

  const [context] = useState<MarkerContextValue>(() => {
    const element = document.createElement('div')
    // The icon has no size, so this puts the middle of the content on the position.
    element.className = 'absolute w-max -translate-1/2'
    const marker = L.marker([latitude, longitude], {
      icon: L.divIcon({ className: '', html: element, iconSize: [0, 0] }),
      draggable,
    })
    return { marker, element }
  })
  const { marker, element } = context

  const handleClick = useEffectEvent((e: MouseEvent) => onClick?.(e))
  const handleMouseEnter = useEffectEvent((e: MouseEvent) => onMouseEnter?.(e))
  const handleMouseLeave = useEffectEvent((e: MouseEvent) => onMouseLeave?.(e))
  const getPosition = () => {
    const { lng, lat } = marker.getLatLng()
    return { lng, lat }
  }
  const handleDragStart = useEffectEvent(() => onDragStart?.(getPosition()))
  const handleDrag = useEffectEvent(() => onDrag?.(getPosition()))
  const handleDragEnd = useEffectEvent(() => onDragEnd?.(getPosition()))

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    element.addEventListener('click', (e) => handleClick(e), { signal })
    element.addEventListener('mouseenter', (e) => handleMouseEnter(e), { signal })
    element.addEventListener('mouseleave', (e) => handleMouseLeave(e), { signal })

    const dragHandlers = {
      dragstart: () => handleDragStart(),
      drag: () => handleDrag(),
      dragend: () => handleDragEnd(),
    }
    marker.on(dragHandlers)
    marker.addTo(map)

    return () => {
      controller.abort()
      marker.off(dragHandlers)
      marker.remove()
    }
  }, [map, marker, element])

  useEffect(() => {
    marker.setLatLng([latitude, longitude])
  }, [marker, latitude, longitude])

  useEffect(() => {
    if (draggable) marker.dragging?.enable()
    else marker.dragging?.disable()
  }, [marker, draggable])

  useEffect(() => {
    if (label) marker.getElement()?.setAttribute('aria-label', label)
    else marker.getElement()?.removeAttribute('aria-label')
  }, [marker, label])

  return <MarkerContext value={context}>{children}</MarkerContext>
}

type MarkerContentProps = {
  /** Custom marker content. Defaults to a blue dot if not provided */
  children?: ReactNode
  /** Additional CSS classes for the marker container */
  className?: string
}

function MarkerContent({ children, className }: MarkerContentProps) {
  const { element } = useMarkerContext()

  return createPortal(
    <div className={cn('relative cursor-pointer', className)}>
      {children || <DefaultMarkerIcon />}
    </div>,
    element,
  )
}

function DefaultMarkerIcon() {
  return (
    <div className="relative h-4 w-4 rounded-full border-2 border-white bg-blue-500 shadow-lg" />
  )
}

/** Pixels between a position and its popup or tooltip. */
const defaultOffset = 16

function createPopup(L: typeof Leaflet, offset: number) {
  const container = document.createElement('div')
  const popup = L.popup({
    offset: [0, -offset],
    closeButton: false,
    // The content decides the width.
    minWidth: 0,
    maxWidth: 1000,
  }).setContent(container)
  return { popup, container }
}

type PopupBoxProps = {
  children: ReactNode
  className?: string
  closeButton: boolean
  onClose: () => void
}

function PopupBox({ children, className, closeButton, onClose }: PopupBoxProps) {
  return (
    <div
      className={cn(
        'relative animate-in rounded-md border bg-popover p-3 text-popover-foreground shadow-sm fade-in-0 zoom-in-95',
        className,
      )}
    >
      {closeButton && (
        <button
          type="button"
          onClick={onClose}
          className="absolute top-1 right-1 z-10 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:outline-none"
          aria-label="Stäng"
        >
          <X className="h-4 w-4" />
        </button>
      )}
      {children}
    </div>
  )
}

type MarkerPopupProps = {
  /** Popup content */
  children: ReactNode
  /** Additional CSS classes for the popup container */
  className?: string
  /** Show a close button in the popup (default: false) */
  closeButton?: boolean
  /** Pixels between the marker and the popup (default: 16) */
  offset?: number
}

function MarkerPopup({
  children,
  className,
  closeButton = false,
  offset = defaultOffset,
}: MarkerPopupProps) {
  const { L } = useMap()
  const { marker } = useMarkerContext()
  const [{ popup, container }] = useState(() => createPopup(L, offset))

  useEffect(() => {
    marker.bindPopup(popup)
    return () => {
      marker.unbindPopup()
    }
  }, [marker, popup])

  return createPortal(
    <PopupBox className={className} closeButton={closeButton} onClose={() => popup.close()}>
      {children}
    </PopupBox>,
    container,
  )
}

/** The side of the marker with room for the tooltip. */
function getTooltipPlacement(
  map: Leaflet.Map,
  position: Leaflet.LatLng,
  offset: number,
): { direction: Leaflet.Direction; offset: Leaflet.PointTuple } {
  const { x, y } = map.latLngToContainerPoint(position)
  if (x < 120) return { direction: 'right', offset: [offset, 0] }
  if (x > map.getSize().x - 120) return { direction: 'left', offset: [-offset, 0] }
  if (y < 60) return { direction: 'bottom', offset: [0, offset] }
  return { direction: 'top', offset: [0, -offset] }
}

type MarkerTooltipProps = {
  /** Tooltip content */
  children: ReactNode
  /** Additional CSS classes for the tooltip container */
  className?: string
  /** Pixels between the marker and the tooltip (default: 16) */
  offset?: number
}

function MarkerTooltip({ children, className, offset = defaultOffset }: MarkerTooltipProps) {
  const { L, map } = useMap()
  const { marker, element } = useMarkerContext()
  const [container] = useState(() => document.createElement('div'))

  useEffect(() => {
    let tooltip: Leaflet.Tooltip | undefined
    const close = () => {
      tooltip?.remove()
      tooltip = undefined
    }
    const open = () => {
      close()
      if (marker.isPopupOpen()) return
      const position = marker.getLatLng()
      tooltip = L.tooltip({ ...getTooltipPlacement(map, position, offset), opacity: 1 })
        .setLatLng(position)
        .setContent(container)
        .addTo(map)
    }

    element.addEventListener('mouseenter', open)
    element.addEventListener('mouseleave', close)
    marker.on('popupopen dragstart', close)

    return () => {
      element.removeEventListener('mouseenter', open)
      element.removeEventListener('mouseleave', close)
      marker.off('popupopen dragstart', close)
      close()
    }
  }, [L, map, marker, element, container, offset])

  return createPortal(
    <div
      className={cn(
        'animate-in rounded-md bg-foreground px-2 py-1 text-xs text-background shadow-sm fade-in-0 zoom-in-95',
        className,
      )}
    >
      {children}
    </div>,
    container,
  )
}

type MarkerLabelProps = {
  /** Label text content */
  children: ReactNode
  /** Additional CSS classes for the label */
  className?: string
  /** Position of the label relative to the marker (default: "top") */
  position?: 'top' | 'bottom'
}

function MarkerLabel({ children, className, position = 'top' }: MarkerLabelProps) {
  const positionClasses = {
    top: 'bottom-full mb-1',
    bottom: 'top-full mt-1',
  }

  return (
    <div
      className={cn(
        'absolute left-1/2 -translate-x-1/2 whitespace-nowrap',
        'text-[10px] font-medium text-foreground',
        positionClasses[position],
        className,
      )}
    >
      {children}
    </div>
  )
}

type MapControlsProps = {
  /** Position of the controls on the map (default: "bottom-right") */
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
  /** Show zoom in/out buttons (default: true) */
  showZoom?: boolean
  /** Show locate button to find user's location (default: false) */
  showLocate?: boolean
  /** Show fullscreen toggle button (default: false) */
  showFullscreen?: boolean
  /** Additional CSS classes for the controls container */
  className?: string
  /** Callback with user coordinates when located */
  onLocate?: (coords: { longitude: number; latitude: number }) => void
}

const positionClasses = {
  'top-left': 'top-2 left-2',
  'top-right': 'top-2 right-2',
  'bottom-left': 'bottom-2 left-2',
  'bottom-right': 'bottom-10 right-2',
}

function ControlGroup({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-md border border-border bg-background shadow-sm [&>button:not(:last-child)]:border-b [&>button:not(:last-child)]:border-border">
      {children}
    </div>
  )
}

function ControlButton({
  onClick,
  label,
  children,
  disabled = false,
}: {
  onClick: () => void
  label: string
  children: React.ReactNode
  disabled?: boolean
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      type="button"
      className={cn(
        'flex size-8 items-center justify-center transition-colors hover:bg-accent dark:hover:bg-accent/40',
        disabled && 'pointer-events-none cursor-not-allowed opacity-50',
      )}
      disabled={disabled}
    >
      {children}
    </button>
  )
}

function MapControls({
  position = 'bottom-right',
  showZoom = true,
  showLocate = false,
  showFullscreen = false,
  className,
  onLocate,
}: MapControlsProps) {
  const { map } = useMap()
  const [waitingForLocation, setWaitingForLocation] = useState(false)

  const handleLocate = () => {
    if (!('geolocation' in navigator)) return
    setWaitingForLocation(true)
    navigator.geolocation.getCurrentPosition(
      ({ coords: { longitude, latitude } }) => {
        map.flyTo([latitude, longitude], 15, { duration: 1.5 })
        onLocate?.({ longitude, latitude })
        setWaitingForLocation(false)
      },
      (error) => {
        console.error('Error getting location:', error)
        setWaitingForLocation(false)
      },
    )
  }

  const handleFullscreen = () => {
    // The parent also holds the controls.
    const container = map.getContainer().parentElement
    if (document.fullscreenElement) void document.exitFullscreen()
    else void container?.requestFullscreen()
  }

  return (
    <div
      className={cn('absolute z-10 flex flex-col gap-1.5', positionClasses[position], className)}
    >
      {showZoom && (
        <ControlGroup>
          <ControlButton onClick={() => map.zoomIn(1)} label="Zooma in">
            <Plus className="size-4" />
          </ControlButton>
          <ControlButton onClick={() => map.zoomOut(1)} label="Zooma ut">
            <Minus className="size-4" />
          </ControlButton>
        </ControlGroup>
      )}
      {showLocate && (
        <ControlGroup>
          <ControlButton
            onClick={handleLocate}
            label="Visa min position"
            disabled={waitingForLocation}
          >
            {waitingForLocation ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Locate className="size-4" />
            )}
          </ControlButton>
        </ControlGroup>
      )}
      {showFullscreen && (
        <ControlGroup>
          <ControlButton onClick={handleFullscreen} label="Helskärm">
            <Maximize className="size-4" />
          </ControlButton>
        </ControlGroup>
      )}
    </div>
  )
}

type MapPopupProps = {
  /** Longitude coordinate for popup position */
  longitude: number
  /** Latitude coordinate for popup position */
  latitude: number
  /** Callback when popup is closed */
  onClose?: () => void
} & MarkerPopupProps

function MapPopup({
  longitude,
  latitude,
  onClose,
  children,
  className,
  closeButton = false,
  offset = defaultOffset,
}: MapPopupProps) {
  const { L, map } = useMap()
  const [{ popup, container }] = useState(() => createPopup(L, offset))
  const handleClose = useEffectEvent(() => onClose?.())

  useEffect(() => {
    popup.setLatLng([latitude, longitude])
  }, [popup, latitude, longitude])

  useEffect(() => {
    const onRemove = () => handleClose()
    popup.on('remove', onRemove)
    popup.openOn(map)

    return () => {
      popup.off('remove', onRemove)
      popup.remove()
    }
  }, [map, popup])

  return createPortal(
    <PopupBox className={className} closeButton={closeButton} onClose={() => popup.close()}>
      {children}
    </PopupBox>,
    container,
  )
}

type MapRouteProps = {
  /** Array of [longitude, latitude] coordinate pairs defining the route */
  coordinates: Array<LngLat>
  /** Line color as CSS color value (default: "#4285F4") */
  color?: string
  /** Line width in pixels (default: 3) */
  width?: number
  /** Line opacity from 0 to 1 (default: 0.8) */
  opacity?: number
  /** Dash pattern [dash length, gap length] for dashed lines, in line widths */
  dashArray?: [number, number]
  /** Callback when the route line is clicked */
  onClick?: () => void
  /** Callback when mouse enters the route line */
  onMouseEnter?: () => void
  /** Callback when mouse leaves the route line */
  onMouseLeave?: () => void
  /** Whether the route is interactive - shows pointer cursor on hover (default: true) */
  interactive?: boolean
}

function MapRoute({
  coordinates,
  color = '#4285F4',
  width = 3,
  opacity = 0.8,
  dashArray,
  onClick,
  onMouseEnter,
  onMouseLeave,
  interactive = true,
}: MapRouteProps) {
  const { L, map } = useMap()
  const handleClick = useEffectEvent(() => onClick?.())
  const handleMouseEnter = useEffectEvent(() => onMouseEnter?.())
  const handleMouseLeave = useEffectEvent(() => onMouseLeave?.())
  const dashes = dashArray?.map((length) => length * width).join(' ')

  useEffect(() => {
    const line = L.polyline(coordinates.map(toLatLng), {
      color,
      weight: width,
      opacity,
      dashArray: dashes,
      interactive,
    })
    line.on({
      click: () => handleClick(),
      mouseover: () => handleMouseEnter(),
      mouseout: () => handleMouseLeave(),
    })
    line.addTo(map)

    return () => {
      line.remove()
    }
  }, [L, map, coordinates, color, width, opacity, dashes, interactive])

  return null
}

export {
  Map,
  MapControls,
  MapMarker,
  MapPopup,
  MapRoute,
  MarkerContent,
  MarkerLabel,
  MarkerPopup,
  MarkerTooltip,
  useMap,
}

export type { MapRef }
