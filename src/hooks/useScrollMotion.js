import { useEffect } from 'react'

// Scroll motion for the whole page.
// 1. [data-reveal] blocks rise into place once, the first time they enter the view.
// 2. [data-scrub] elements get a --progress (0 to 1) that follows the scrollbar both ways.
// Content stays visible without script and under reduced motion: the hidden start
// state only applies while <html> carries .motion-ready, which this hook adds.
export default function useScrollMotion() {
  useEffect(() => {
    const root = document.documentElement
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (reduce.matches || !('IntersectionObserver' in window)) return

    root.classList.add('motion-ready')

    const reveal = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add('is-revealed')
          reveal.unobserve(entry.target)
        }
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.08 },
    )
    const watch = (scope) => {
      scope
        .querySelectorAll?.('[data-reveal]:not(.is-revealed)')
        .forEach((node) => reveal.observe(node))
    }
    watch(document)

    // A keyboard user must never land on a block that is still hidden:
    // the first Tab switches every reveal off for the rest of the visit.
    const onKey = (event) => {
      if (event.key !== 'Tab') return
      root.classList.add('keyboard-nav')
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('focusin', onFocus)
    }
    document.addEventListener('keydown', onKey)
    const onFocus = (event) => {
      const block = event.target.closest?.('[data-reveal]:not(.is-revealed)')
      if (!block) return
      block.classList.add('is-revealed', 'is-instant')
      reveal.unobserve(block)
    }
    document.addEventListener('focusin', onFocus)

    // Filtered project cards and loaded repositories mount later.
    const mutations = new MutationObserver((records) => {
      for (const record of records) {
        record.addedNodes.forEach((node) => {
          if (node.nodeType !== 1) return
          if (node.matches('[data-reveal]')) reveal.observe(node)
          watch(node)
        })
      }
    })
    const main = document.getElementById('main-content')
    if (main) mutations.observe(main, { childList: true, subtree: true })

    let frame = 0
    const scrub = () => {
      frame = 0
      const view = window.innerHeight
      document.querySelectorAll('[data-scrub]').forEach((node) => {
        const box = node.getBoundingClientRect()
        // 0 when the element's top reaches 80% of the screen, 1 when its bottom passes 45%.
        const start = view * 0.8
        const end = view * 0.45
        const span = box.height + start - end
        const value = Math.min(1, Math.max(0, (start - box.top) / span))
        node.style.setProperty('--progress', value.toFixed(4))
        node.dispatchEvent(new CustomEvent('scrub', { detail: value }))
      })
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(scrub)
    }
    scrub()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)

    const onReduce = () => {
      if (!reduce.matches) return
      root.classList.remove('motion-ready')
    }
    reduce.addEventListener('change', onReduce)

    return () => {
      reveal.disconnect()
      document.removeEventListener('keydown', onKey)
      root.classList.remove('keyboard-nav')
      mutations.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      reduce.removeEventListener('change', onReduce)
      root.classList.remove('motion-ready')
    }
  }, [])
}
