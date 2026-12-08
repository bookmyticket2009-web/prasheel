import type { ProjectVisual as ProjectVisualType } from '../data/projects'

interface ProjectVisualProps {
  visual: ProjectVisualType
  title: string
  projectId: string
}

/* ---------- EDITH — on-device AI phone ---------- */

function DeviceVisual({ title }: { title: string }) {
  return (
    <span className="pv pv--device" aria-hidden="true">
      <span className="pv-device__grid" />
      <span className="pv-device__glow" />
      <span className="pv-device__frame">
        <span className="pv-device__notch" />
        <span className="pv-device__screen">
          <span className="pv-device__status">
            <span>9:41</span>
            <span className="pv-device__status-icons">
              <span />
              <span />
              <span />
            </span>
          </span>

          <span className="pv-device__assistant">
            <span className="pv-device__avatar">AI</span>
            <span className="pv-device__assistant-name">EDITH</span>
            <span className="pv-device__online">running locally</span>
          </span>

          <span className="pv-device__bubble">
            Always. Everything runs on this phone.
          </span>

          <span className="pv-device__chips">
            <span>on-device</span>
            <span>no cloud</span>
          </span>

          <span className="pv-device__prompt">
            Ask EDITH to plan your day
            <span className="pv-device__send" />
          </span>
        </span>
      </span>
      <span className="pv__caption">{title} / On-device AI</span>
      <span className="pv__counter">LOCAL · PRIVATE</span>
    </span>
  )
}

/* ---------- Little Hearthe — bakery storefront ---------- */

function CroissantIcon() {
  return (
    <svg viewBox="0 0 100 100">
      <path
        d="M18 58c0-17 13-30 32-30s32 13 32 30c0 7-6 12-13 10-6-2-9-7-9-13 0-2-2-4-4-4s-4 2-4 4c0 6-3 11-9 13-7 2-13-3-13-10Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
      />
      <path d="M35 35 30 24M50 30V18M65 35l5-11" stroke="currentColor" strokeWidth="3" />
    </svg>
  )
}

function LoafIcon() {
  return (
    <svg viewBox="0 0 100 100">
      <path
        d="M20 62c0-15 9-26 30-26s30 11 30 26c0 9-6 15-15 15H35c-9 0-15-6-15-15Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
      />
      <path d="M34 51c4-4 8-4 12 0M54 51c4-4 8-4 12 0" stroke="currentColor" strokeWidth="3" />
    </svg>
  )
}

function CupcakeIcon() {
  return (
    <svg viewBox="0 0 100 100">
      <path d="M30 52h40l-6 28H36l-6-28Z" fill="none" stroke="currentColor" strokeWidth="3" />
      <path
        d="M30 52c0-8 6-14 14-14 1-8 12-10 15-3 7-2 12 4 11 10 4 1 5 7 0 9H30Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
      />
      <circle cx="50" cy="28" r="4" fill="currentColor" />
    </svg>
  )
}

function CookieIcon() {
  return (
    <svg viewBox="0 0 100 100">
      <circle cx="50" cy="50" r="29" fill="none" stroke="currentColor" strokeWidth="3" />
      <circle cx="41" cy="42" r="3.4" fill="currentColor" />
      <circle cx="58" cy="38" r="2.6" fill="currentColor" />
      <circle cx="54" cy="58" r="3.4" fill="currentColor" />
      <circle cx="37" cy="60" r="2.6" fill="currentColor" />
    </svg>
  )
}

function BakeryVisual({ title }: { title: string }) {
  return (
    <span className="pv pv--bakery" aria-hidden="true">
      <span className="pv-bakery__grid" />
      <span className="pv-bakery__header">
        <span className="pv-bakery__brand">
          little hearthe<span>.com</span>
        </span>
        <span className="pv-bakery__tag">Fresh from the oven</span>
      </span>

      <span className="pv-bakery__shelf">
        {[
          { label: 'Croissant', icon: <CroissantIcon />, price: '₹40' },
          { label: 'Sourdough', icon: <LoafIcon />, price: '₹120' },
          { label: 'Cupcake', icon: <CupcakeIcon />, price: '₹60' },
          { label: 'Cookie', icon: <CookieIcon />, price: '₹30' },
        ].map((item) => (
          <span className="pv-bakery__card" key={item.label}>
            <span className="pv-bakery__art">{item.icon}</span>
            <span className="pv-bakery__name">{item.label}</span>
            <span className="pv-bakery__price">{item.price}</span>
          </span>
        ))}
      </span>

      <span className="pv-bakery__footer">
        <span className="pv-bakery__chip">fresh daily</span>
        <span className="pv-bakery__chip">mobile friendly</span>
        <span className="pv-bakery__order">Order</span>
      </span>

      <span className="pv__caption">{title} / Bakery storefront</span>
      <span className="pv__counter">RESPONSIVE · WEB</span>
    </span>
  )
}

/* ---------- Steam Squad Momos — live order system ---------- */

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m4 12 5 5L20 6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="square" />
    </svg>
  )
}

function OrderVisual({ title }: { title: string }) {
  return (
    <span className="pv pv--signal pv--orders" aria-hidden="true">
      <span className="pv__grid pv__grid--dense" />

      <span className="pv-order__ticket">
        <span className="pv-order__ticket-label">Pickup token</span>
        <span className="pv-order__token">SS-001</span>
        <span className="pv-order__paid">
          <span className="pv-order__paid-icon"><CheckIcon /></span>
          Paid
        </span>
        <span className="pv-order__perforation" />
      </span>

      <span className="pv-order__panel">
        <span className="pv-order__row">
          <span>Refund window</span>
          <strong>5:00</strong>
        </span>
        <span className="pv-order__bar">
          <span />
        </span>
        <span className="pv-order__row">
          <span>Payment</span>
          <strong>Razorpay</strong>
        </span>
        <span className="pv-order__row">
          <span>Status</span>
          <strong className="pv-order__live">Live orders</strong>
        </span>
      </span>

      <span className="pv-order__admin">
        <span className="pv-order__admin-head">Admin · orders</span>
        {['SS-001 · paid', 'SS-002 · preparing', 'SS-003 · ready'].map((row) => (
          <span className="pv-order__admin-row" key={row}>
            <span className="pv-order__dot" />
            {row}
          </span>
        ))}
      </span>

      <span className="pv__caption">{title} / Order system</span>
      <span className="pv__counter">RAZORPAY · REAL</span>
    </span>
  )
}

/**
 * Each project gets its own visual language rather than a repeated card shell.
 */
export function ProjectVisual({ visual, title, projectId }: ProjectVisualProps) {
  if (visual === 'device' && projectId === 'edith') {
    return <DeviceVisual title={title} />
  }

  if (visual === 'bakery' && projectId === 'little-hearthe') {
    return <BakeryVisual title={title} />
  }

  return <OrderVisual title={title} />
}
