/* @ds-bundle: {"format":4,"namespace":"ElixirDesignSystem_b4fbc8","components":[{"name":"FilterChip","sourcePath":"components/commerce/FilterChip.jsx"},{"name":"PriceBlock","sourcePath":"components/commerce/PriceBlock.jsx"},{"name":"ProductCard","sourcePath":"components/commerce/ProductCard.jsx"},{"name":"SaleBadge","sourcePath":"components/commerce/SaleBadge.jsx"},{"name":"ChatBubble","sourcePath":"components/concierge/ChatBubble.jsx"},{"name":"ChatInput","sourcePath":"components/concierge/ChatInput.jsx"},{"name":"ConciergeModal","sourcePath":"components/concierge/ConciergeModal.jsx"},{"name":"ConciergePromptBar","sourcePath":"components/concierge/ConciergePromptBar.jsx"},{"name":"Button","sourcePath":"components/core/Button.jsx"},{"name":"CoinCounter","sourcePath":"components/core/CoinCounter.jsx"},{"name":"Icon","sourcePath":"components/core/Icon.jsx"},{"name":"SectionHeader","sourcePath":"components/core/SectionHeader.jsx"},{"name":"TabBar","sourcePath":"components/core/TabBar.jsx"},{"name":"TopBar","sourcePath":"components/core/TopBar.jsx"},{"name":"ActiveDaysTracker","sourcePath":"components/earn/ActiveDaysTracker.jsx"},{"name":"CoinObject","sourcePath":"components/earn/CoinObject.jsx"},{"name":"RecentActivityCard","sourcePath":"components/earn/RecentActivityCard.jsx"},{"name":"RewardGateRibbon","sourcePath":"components/earn/RewardGateRibbon.jsx"},{"name":"RewardTrophy","sourcePath":"components/earn/RewardTrophy.jsx"},{"name":"StatReadout","sourcePath":"components/earn/StatReadout.jsx"},{"name":"TargetDial","sourcePath":"components/earn/TargetDial.jsx"},{"name":"TierBadge","sourcePath":"components/earn/TierBadge.jsx"},{"name":"NameField","sourcePath":"components/forms/NameField.jsx"},{"name":"NumericKeypad","sourcePath":"components/forms/NumericKeypad.jsx"},{"name":"OtpInput","sourcePath":"components/forms/OtpInput.jsx"},{"name":"EmptyState","sourcePath":"components/rewards/EmptyState.jsx"},{"name":"RewardsPanel","sourcePath":"components/rewards/RewardsPanel.jsx"},{"name":"SupportRow","sourcePath":"components/rewards/SupportRow.jsx"}],"sourceHashes":{"components/commerce/FilterChip.jsx":"b98b5363576a","components/commerce/PriceBlock.jsx":"740758c495d1","components/commerce/ProductCard.jsx":"5d87bb1ebbc0","components/commerce/SaleBadge.jsx":"f716c870b708","components/concierge/ChatBubble.jsx":"0439bbc8e619","components/concierge/ChatInput.jsx":"ca23b933f616","components/concierge/ConciergeModal.jsx":"70629041a87a","components/concierge/ConciergePromptBar.jsx":"13de62b20cdc","components/core/Button.jsx":"8daeb5c56325","components/core/CoinCounter.jsx":"a2037f4e83d8","components/core/Icon.jsx":"963bae23e93f","components/core/SectionHeader.jsx":"6930939ccc75","components/core/TabBar.jsx":"0956e7823701","components/core/TopBar.jsx":"5a225e5c908e","components/earn/ActiveDaysTracker.jsx":"1f71dd63b5de","components/earn/CoinObject.jsx":"8649c9d91d4b","components/earn/RecentActivityCard.jsx":"4158cad3a76a","components/earn/RewardGateRibbon.jsx":"8a9227da07b2","components/earn/RewardTrophy.jsx":"591966b7b816","components/earn/StatReadout.jsx":"17ef1a69b4bf","components/earn/TargetDial.jsx":"6a5fa9607c52","components/earn/TierBadge.jsx":"9a67e320447e","components/forms/NameField.jsx":"9f27617d2499","components/forms/NumericKeypad.jsx":"0e26dd954a58","components/forms/OtpInput.jsx":"f0d3242e3bd1","components/rewards/EmptyState.jsx":"09ac804053ba","components/rewards/RewardsPanel.jsx":"a67cfb2e8611","components/rewards/SupportRow.jsx":"3732d2cb77a3"},"inlinedExternals":[],"unexposedExports":[]} */

(() => {

const __ds_ns = (window.ElixirDesignSystem_b4fbc8 = window.ElixirDesignSystem_b4fbc8 || {});

const __ds_scope = {};

(__ds_ns.__errors = __ds_ns.__errors || []);

// components/commerce/FilterChip.jsx
try { (() => {
function FilterChip({
  children,
  active = false,
  onClick
}) {
  return /*#__PURE__*/React.createElement("button", {
    onClick: onClick,
    style: {
      flex: 'none',
      background: active ? 'var(--accent)' : 'var(--surface-2)',
      color: active ? 'var(--accent-fg)' : 'var(--text-secondary)',
      border: 'none',
      borderRadius: 'var(--radius-pill)',
      padding: '6px 12px',
      font: '400 var(--body-sm-size)/1.4 var(--font-sans)',
      cursor: 'pointer',
      transition: 'background-color var(--dur-micro) var(--ease-ios), color var(--dur-micro) var(--ease-ios)'
    }
  }, children);
}
Object.assign(__ds_scope, { FilterChip });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/commerce/FilterChip.jsx", error: String((e && e.message) || e) }); }

// components/commerce/PriceBlock.jsx
try { (() => {
function PriceBlock({
  price,
  original
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'baseline',
      gap: 6
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      font: 'var(--price-weight) var(--price-size)/1.2 var(--font-sans)',
      color: 'var(--text-heading)'
    }
  }, price), original && /*#__PURE__*/React.createElement("span", {
    style: {
      font: '400 var(--price-strike-size)/1.2 var(--font-sans)',
      color: 'var(--text-disabled)',
      textDecoration: 'line-through'
    }
  }, original));
}
Object.assign(__ds_scope, { PriceBlock });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/commerce/PriceBlock.jsx", error: String((e && e.message) || e) }); }

// components/commerce/SaleBadge.jsx
try { (() => {
function SaleBadge({
  children = '10% off',
  variant = 'sale'
}) {
  return /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'inline-block',
      background: variant === 'alt' ? 'var(--sale-alt)' : 'var(--sale)',
      color: 'var(--on-sale)',
      borderRadius: 'var(--radius-sm)',
      padding: '2px 6px',
      font: 'var(--label-caps-weight) var(--label-caps-sm-size)/1.3 var(--font-sans)',
      letterSpacing: 'var(--label-caps-sm-ls)',
      textTransform: 'uppercase'
    }
  }, children);
}
Object.assign(__ds_scope, { SaleBadge });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/commerce/SaleBadge.jsx", error: String((e && e.message) || e) }); }

// components/commerce/ProductCard.jsx
try { (() => {
function ProductCard({
  brand,
  name,
  price,
  original,
  discount,
  image,
  locked = false,
  width = 132,
  onClick
}) {
  return /*#__PURE__*/React.createElement("button", {
    onClick: locked ? undefined : onClick,
    style: {
      width,
      flex: 'none',
      textAlign: 'left',
      background: 'var(--surface-1)',
      border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-md)',
      padding: 10,
      cursor: locked ? 'default' : 'pointer',
      opacity: locked ? 0.45 : 1,
      filter: locked ? 'grayscale(0.6)' : 'none',
      transition: 'opacity var(--dur-micro) var(--ease-ios), transform var(--dur-micro) var(--ease-ios)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      background: 'var(--product-tile)',
      borderRadius: 'var(--radius-sm)',
      aspectRatio: '1 / 1',
      overflow: 'hidden'
    }
  }, image && /*#__PURE__*/React.createElement("img", {
    src: image,
    alt: "",
    style: {
      width: '100%',
      height: '100%',
      objectFit: 'contain',
      mixBlendMode: 'multiply'
    }
  }), discount && /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      top: 6,
      left: 6
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.SaleBadge, null, discount))), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 10,
      font: 'var(--label-caps-weight) var(--label-caps-sm-size)/1.3 var(--font-sans)',
      letterSpacing: 'var(--label-caps-sm-ls)',
      textTransform: 'uppercase',
      color: 'var(--text-label)'
    }
  }, brand), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 4,
      font: '400 var(--body-sm-size)/var(--body-sm-lh) var(--font-sans)',
      color: 'var(--text-body)',
      display: '-webkit-box',
      WebkitLineClamp: 2,
      WebkitBoxOrient: 'vertical',
      overflow: 'hidden',
      minHeight: 34
    }
  }, name), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 8
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.PriceBlock, {
    price: price,
    original: original
  })));
}
Object.assign(__ds_scope, { ProductCard });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/commerce/ProductCard.jsx", error: String((e && e.message) || e) }); }

// components/concierge/ChatBubble.jsx
try { (() => {
function ChatBubble({
  from = 'user',
  children
}) {
  const user = from === 'user';
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: user ? 'flex-end' : 'flex-start'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: '80%',
      background: user ? 'var(--surface-1)' : 'transparent',
      color: user ? 'var(--text-heading)' : 'var(--text-body)',
      borderRadius: 'var(--radius-lg)',
      padding: user ? '10px 14px' : '10px 0',
      font: '400 var(--body-md-size)/var(--body-md-lh) var(--font-sans)',
      textWrap: 'pretty'
    }
  }, children));
}
Object.assign(__ds_scope, { ChatBubble });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/concierge/ChatBubble.jsx", error: String((e && e.message) || e) }); }

// components/core/Button.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
function Button({
  variant = 'primary',
  children,
  fullWidth = true,
  disabled,
  onClick,
  style,
  ...rest
}) {
  const base = {
    font: 'var(--button-weight) var(--button-size)/1 var(--font-sans)',
    borderRadius: 'var(--radius-pill)',
    border: 'none',
    cursor: disabled ? 'default' : 'pointer',
    height: 'var(--h-cta)',
    padding: '0 var(--space-lg)',
    width: fullWidth ? '100%' : 'auto',
    transition: 'background-color var(--dur-micro) var(--ease-ios), opacity var(--dur-micro) var(--ease-ios)',
    opacity: disabled ? 0.4 : 1
  };
  const variants = {
    primary: {
      background: 'var(--action-bg)',
      color: 'var(--action-fg)'
    },
    ghost: {
      background: 'transparent',
      color: 'var(--text-secondary)'
    },
    mint: {
      background: 'var(--accent)',
      color: 'var(--accent-fg)'
    }
  };
  const press = v => e => {
    if (!disabled && variant === 'primary') e.currentTarget.style.background = v;
  };
  return /*#__PURE__*/React.createElement("button", _extends({
    disabled: disabled,
    onClick: onClick,
    onMouseDown: press('var(--action-bg-pressed)'),
    onMouseUp: press('var(--action-bg)'),
    onMouseLeave: press('var(--action-bg)'),
    style: {
      ...base,
      ...variants[variant],
      ...style
    }
  }, rest), children);
}
Object.assign(__ds_scope, { Button });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Button.jsx", error: String((e && e.message) || e) }); }

// components/core/Icon.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const LUCIDE = 'https://unpkg.com/lucide-static@0.436.0/icons/';
function Icon({
  name,
  size = 20,
  color = 'currentColor',
  style,
  ...rest
}) {
  const url = LUCIDE + name + '.svg';
  return /*#__PURE__*/React.createElement("span", _extends({
    "aria-hidden": "true",
    style: {
      display: 'inline-block',
      width: size,
      height: size,
      flex: 'none',
      backgroundColor: color,
      WebkitMaskImage: 'url(' + url + ')',
      maskImage: 'url(' + url + ')',
      WebkitMaskRepeat: 'no-repeat',
      maskRepeat: 'no-repeat',
      WebkitMaskSize: 'contain',
      maskSize: 'contain',
      WebkitMaskPosition: 'center',
      maskPosition: 'center',
      ...style
    }
  }, rest));
}
Object.assign(__ds_scope, { Icon });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Icon.jsx", error: String((e && e.message) || e) }); }

// components/concierge/ChatInput.jsx
try { (() => {
function ChatInput({
  value = '',
  placeholder = 'have a message…',
  onChange,
  onSend
}) {
  return /*#__PURE__*/React.createElement("form", {
    onSubmit: e => {
      e.preventDefault();
      onSend && onSend();
    },
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      background: 'var(--surface-field)',
      borderRadius: 'var(--radius-pill)',
      height: 'var(--h-chat-input)',
      padding: '0 6px 0 var(--space-base)'
    }
  }, /*#__PURE__*/React.createElement("input", {
    value: value,
    placeholder: placeholder,
    onChange: e => onChange && onChange(e.target.value),
    style: {
      flex: 1,
      background: 'none',
      border: 'none',
      outline: 'none',
      color: 'var(--text-heading)',
      font: '400 var(--body-md-size)/1 var(--font-sans)'
    }
  }), /*#__PURE__*/React.createElement("button", {
    type: "submit",
    "aria-label": "Send",
    style: {
      width: 32,
      height: 32,
      borderRadius: '50%',
      border: 'none',
      background: 'var(--system-blue)',
      display: 'grid',
      placeItems: 'center',
      cursor: 'pointer'
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: "arrow-up",
    size: 18,
    color: "#fff"
  })));
}
Object.assign(__ds_scope, { ChatInput });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/concierge/ChatInput.jsx", error: String((e && e.message) || e) }); }

// components/concierge/ConciergeModal.jsx
try { (() => {
function ConciergeModal({
  open = true,
  onClose,
  children,
  footer
}) {
  if (!open) return null;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      background: 'rgba(0,0,0,.5)',
      display: 'flex',
      alignItems: 'flex-end',
      zIndex: 20
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: '100%',
      height: '88%',
      background: 'var(--bg-immersive)',
      borderRadius: 'var(--radius-sheet) var(--radius-sheet) 0 0',
      display: 'flex',
      flexDirection: 'column',
      animation: 'none'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: 'var(--space-base)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      font: 'var(--title-weight) var(--title-size)/1.3 var(--font-sans)',
      color: 'var(--text-heading)'
    }
  }, "Concierge"), /*#__PURE__*/React.createElement("button", {
    onClick: onClose,
    "aria-label": "Close",
    style: {
      background: 'none',
      border: 'none',
      cursor: 'pointer',
      padding: 4,
      lineHeight: 0
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: "x",
    size: 20,
    color: "var(--text-secondary)"
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      overflowY: 'auto',
      padding: '0 var(--space-base)',
      display: 'grid',
      gap: 'var(--space-sm)',
      alignContent: 'start'
    }
  }, children), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: 'var(--space-base)'
    }
  }, footer)));
}
Object.assign(__ds_scope, { ConciergeModal });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/concierge/ConciergeModal.jsx", error: String((e && e.message) || e) }); }

// components/concierge/ConciergePromptBar.jsx
try { (() => {
function ConciergePromptBar({
  prompt = 'What can I add to these?',
  onClick
}) {
  return /*#__PURE__*/React.createElement("button", {
    onClick: onClick,
    style: {
      width: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 'var(--space-sm)',
      height: 48,
      background: 'var(--surface-2)',
      border: 'none',
      borderRadius: 'var(--radius-pill)',
      padding: '12px var(--space-base)',
      cursor: 'pointer'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      font: '400 var(--body-md-size)/1 var(--font-sans)',
      color: 'var(--text-body)'
    }
  }, prompt), /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: "arrow-right",
    size: 18,
    color: "var(--ink)"
  }));
}
Object.assign(__ds_scope, { ConciergePromptBar });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/concierge/ConciergePromptBar.jsx", error: String((e && e.message) || e) }); }

// components/core/SectionHeader.jsx
try { (() => {
function SectionHeader({
  title,
  description,
  action
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '0 var(--screen-gutter)',
      marginBottom: 'var(--space-sm)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'baseline',
      justifyContent: 'space-between',
      gap: 'var(--space-sm)'
    }
  }, /*#__PURE__*/React.createElement("h2", {
    style: {
      margin: 0,
      font: '400 var(--display-lg-size)/var(--display-lg-lh) var(--font-serif)',
      letterSpacing: 'var(--display-lg-ls)',
      color: 'var(--text-heading)'
    }
  }, title), action), description && /*#__PURE__*/React.createElement("p", {
    style: {
      margin: '6px 0 0',
      font: '400 var(--body-md-size)/var(--body-md-lh) var(--font-sans)',
      color: 'var(--text-secondary)',
      textWrap: 'pretty'
    }
  }, description));
}
Object.assign(__ds_scope, { SectionHeader });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/SectionHeader.jsx", error: String((e && e.message) || e) }); }

// components/core/TabBar.jsx
try { (() => {
const TABS = [{
  id: 'home',
  label: 'Home',
  icon: 'house'
}, {
  id: 'shop',
  label: 'Shop',
  icon: 'shopping-bag'
}, {
  id: 'card',
  label: 'Card',
  icon: 'credit-card'
}];
function TabBar({
  active = 'home',
  onChange,
  tabs = TABS
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      height: 'var(--h-tabbar)',
      display: 'flex',
      background: 'var(--bg-page)',
      borderTop: '1px solid var(--border-subtle)'
    }
  }, tabs.map(t => {
    const on = t.id === active;
    return /*#__PURE__*/React.createElement("button", {
      key: t.id,
      onClick: () => onChange && onChange(t.id),
      style: {
        flex: 1,
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
        color: on ? 'var(--text-heading)' : 'var(--text-disabled)',
        transition: 'color var(--dur-micro) var(--ease-ios)'
      }
    }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
      name: t.icon,
      size: 20
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        font: 'var(--tab-weight) var(--tab-size)/1.2 var(--font-sans)',
        letterSpacing: 'var(--tab-ls)'
      }
    }, t.label));
  }));
}
Object.assign(__ds_scope, { TabBar });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/TabBar.jsx", error: String((e && e.message) || e) }); }

// components/earn/ActiveDaysTracker.jsx
try { (() => {
function ActiveDaysTracker({
  done = 3,
  total = 20,
  multiplier = '2x'
}) {
  const remaining = total - done;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      padding: 'var(--space-md) var(--screen-gutter)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      font: '400 var(--display-lg-size)/var(--display-lg-lh) var(--font-serif)',
      letterSpacing: 'var(--display-lg-ls)',
      color: 'var(--text-heading)'
    }
  }, done, " of ", total, " active days done"), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 6,
      font: '400 var(--body-md-size)/var(--body-md-lh) var(--font-sans)',
      color: 'var(--text-secondary)'
    }
  }, remaining, " more active days to ", multiplier, " rewards"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 5,
      marginTop: 'var(--space-base)'
    }
  }, Array.from({
    length: total
  }).map((_, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    style: {
      flex: 1,
      height: 22,
      minWidth: 6,
      borderRadius: 'var(--radius-pill)',
      background: i < done ? 'var(--ink)' : 'var(--border-strong)',
      transition: 'background-color var(--dur-transition) var(--ease-ios)'
    }
  }))));
}
Object.assign(__ds_scope, { ActiveDaysTracker });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/earn/ActiveDaysTracker.jsx", error: String((e && e.message) || e) }); }

// components/earn/CoinObject.jsx
try { (() => {
function CoinObject({
  size = 64,
  style
}) {
  return /*#__PURE__*/React.createElement("div", {
    "aria-hidden": "true",
    style: {
      width: size,
      height: size,
      flex: 'none',
      borderRadius: '50%',
      background: 'var(--coin-gradient)',
      boxShadow: 'inset 0 -' + Math.max(1, size * 0.04) + 'px ' + size * 0.08 + 'px rgba(0,0,0,.35), inset 0 ' + size * 0.03 + 'px ' + size * 0.06 + 'px rgba(255,255,255,.45), 0 ' + size * 0.06 + 'px ' + size * 0.16 + 'px rgba(0,0,0,.45)',
      display: 'grid',
      placeItems: 'center',
      ...style
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: '62%',
      height: '62%',
      borderRadius: '50%',
      border: '1px solid rgba(0,0,0,.18)',
      display: 'grid',
      placeItems: 'center',
      font: '500 ' + size * 0.34 + 'px/1 var(--font-serif)',
      color: 'var(--coin-gold-deep)'
    }
  }, "E"));
}
Object.assign(__ds_scope, { CoinObject });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/earn/CoinObject.jsx", error: String((e && e.message) || e) }); }

// components/core/CoinCounter.jsx
try { (() => {
function CoinCounter({
  balance = '₹0',
  onClick
}) {
  return /*#__PURE__*/React.createElement("button", {
    onClick: onClick,
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 6,
      background: 'var(--surface-2)',
      border: 'none',
      borderRadius: 'var(--radius-pill)',
      padding: '4px 10px',
      cursor: 'pointer'
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.CoinObject, {
    size: 16
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      font: 'var(--label-caps-weight) var(--label-caps-size)/1.3 var(--font-sans)',
      letterSpacing: 'var(--label-caps-ls)',
      textTransform: 'uppercase',
      color: 'var(--currency)'
    }
  }, balance));
}
Object.assign(__ds_scope, { CoinCounter });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/CoinCounter.jsx", error: String((e && e.message) || e) }); }

// components/core/TopBar.jsx
try { (() => {
function TopBar({
  title = 'Home',
  balance,
  showCoins = true
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      height: 'var(--h-topbar)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 var(--screen-gutter)',
      background: 'var(--bg-page)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      font: 'var(--title-weight) var(--title-size)/var(--title-lh) var(--font-sans)',
      letterSpacing: 'var(--title-ls)',
      color: 'var(--text-heading)'
    }
  }, title), showCoins && /*#__PURE__*/React.createElement(__ds_scope.CoinCounter, {
    balance: balance
  }));
}
Object.assign(__ds_scope, { TopBar });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/TopBar.jsx", error: String((e && e.message) || e) }); }

// components/earn/RecentActivityCard.jsx
try { (() => {
function RecentActivityCard({
  source = 'Apple Health',
  duration = '29 min',
  count,
  onClick
}) {
  return /*#__PURE__*/React.createElement("button", {
    onClick: onClick,
    style: {
      width: '100%',
      textAlign: 'left',
      display: 'flex',
      alignItems: 'center',
      gap: 'var(--space-sm)',
      background: 'var(--surface-1)',
      border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-card)',
      padding: 'var(--space-base)',
      cursor: 'pointer'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      font: 'var(--title-weight) var(--title-size)/var(--title-lh) var(--font-sans)',
      color: 'var(--text-heading)'
    }
  }, "Your recent activity"), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 6,
      font: 'var(--label-caps-weight) var(--label-caps-size)/1.3 var(--font-sans)',
      letterSpacing: 'var(--label-caps-ls)',
      textTransform: 'uppercase',
      color: 'var(--text-label)'
    }
  }, source, " \xB7 ", duration)), count != null && /*#__PURE__*/React.createElement("div", {
    style: {
      minWidth: 26,
      height: 26,
      borderRadius: 'var(--radius-pill)',
      background: 'var(--surface-2)',
      display: 'grid',
      placeItems: 'center',
      font: '600 12px var(--font-sans)',
      color: 'var(--text-heading)',
      padding: '0 8px'
    }
  }, count), /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: "chevron-right",
    size: 18,
    color: "var(--text-disabled)"
  }));
}
Object.assign(__ds_scope, { RecentActivityCard });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/earn/RecentActivityCard.jsx", error: String((e && e.message) || e) }); }

// components/earn/RewardGateRibbon.jsx
try { (() => {
function RewardGateRibbon({
  action = 'Log 10 workouts',
  reward = 'Earn 500',
  note = 'Complete workouts to unlock these picks.'
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '0 var(--screen-gutter)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 8,
      background: 'var(--surface-2)',
      borderRadius: 'var(--radius-sm)',
      padding: '8px 12px'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      font: 'var(--label-caps-weight) var(--label-caps-sm-size)/1.3 var(--font-sans)',
      letterSpacing: 'var(--label-caps-sm-ls)',
      textTransform: 'uppercase',
      color: 'var(--text-label)'
    }
  }, action), /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--currency)',
      fontSize: 10
    }
  }, "\u27F6"), /*#__PURE__*/React.createElement("span", {
    style: {
      font: 'var(--label-caps-weight) var(--label-caps-sm-size)/1.3 var(--font-sans)',
      letterSpacing: 'var(--label-caps-sm-ls)',
      textTransform: 'uppercase',
      color: 'var(--currency)'
    }
  }, reward)), note && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 8,
      font: '400 var(--body-sm-size)/var(--body-sm-lh) var(--font-sans)',
      color: 'var(--text-secondary)'
    }
  }, note));
}
Object.assign(__ds_scope, { RewardGateRibbon });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/earn/RewardGateRibbon.jsx", error: String((e && e.message) || e) }); }

// components/earn/RewardTrophy.jsx
try { (() => {
function RewardTrophy({
  label = 'Unlocked 2x rewards',
  detail,
  children
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      background: 'var(--surface-1)',
      border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-lg)',
      padding: 'var(--space-md)',
      display: 'grid',
      justifyItems: 'center',
      gap: 'var(--space-sm)',
      boxShadow: '0 18px 40px rgba(0,0,0,.45)'
    }
  }, children || /*#__PURE__*/React.createElement(__ds_scope.CoinObject, {
    size: 56
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      font: 'var(--label-caps-weight) var(--label-caps-size)/1.3 var(--font-sans)',
      letterSpacing: 'var(--label-caps-ls)',
      textTransform: 'uppercase',
      color: 'var(--currency)',
      textAlign: 'center'
    }
  }, label), detail && /*#__PURE__*/React.createElement("div", {
    style: {
      font: '400 var(--body-sm-size)/var(--body-sm-lh) var(--font-sans)',
      color: 'var(--text-secondary)',
      textAlign: 'center'
    }
  }, detail));
}
Object.assign(__ds_scope, { RewardTrophy });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/earn/RewardTrophy.jsx", error: String((e && e.message) || e) }); }

// components/earn/StatReadout.jsx
try { (() => {
function StatReadout({
  stats = []
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      background: 'var(--surface-1)',
      border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-card)',
      padding: 'var(--space-base)',
      display: 'grid',
      gap: 'var(--space-base)'
    }
  }, stats.map((s, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    style: {
      display: 'flex',
      alignItems: 'baseline',
      justifyContent: 'space-between',
      gap: 'var(--space-base)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      font: 'var(--label-caps-weight) var(--label-caps-size)/1.3 var(--font-sans)',
      letterSpacing: 'var(--label-caps-ls)',
      textTransform: 'uppercase',
      color: 'var(--text-label)'
    }
  }, s.label), /*#__PURE__*/React.createElement("span", {
    style: {
      font: 'var(--stat-weight) var(--stat-size)/var(--stat-lh) var(--font-mono)',
      color: 'var(--text-heading)'
    }
  }, s.value))));
}
Object.assign(__ds_scope, { StatReadout });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/earn/StatReadout.jsx", error: String((e && e.message) || e) }); }

// components/earn/TargetDial.jsx
try { (() => {
function TargetDial({
  value = 5,
  min = 1,
  max = 7,
  onChange,
  multiplier = '2x'
}) {
  const pct = (value - min) / (max - min) * 100;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      padding: 'var(--space-md) var(--screen-gutter)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'baseline',
      justifyContent: 'space-between'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      font: 'var(--stat-weight) var(--stat-size)/var(--stat-lh) var(--font-mono)',
      color: 'var(--text-heading)'
    }
  }, value, " days/week"), /*#__PURE__*/React.createElement("div", {
    style: {
      font: 'var(--label-caps-weight) var(--label-caps-size)/1.3 var(--font-sans)',
      letterSpacing: 'var(--label-caps-ls)',
      textTransform: 'uppercase',
      color: 'var(--currency)'
    }
  }, multiplier, " rewards")), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      marginTop: 'var(--space-base)',
      height: 24,
      display: 'flex',
      alignItems: 'center'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 0,
      right: 0,
      height: 4,
      borderRadius: 'var(--radius-pill)',
      background: 'var(--border-strong)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 0,
      width: pct + '%',
      height: 4,
      borderRadius: 'var(--radius-pill)',
      background: 'var(--currency)'
    }
  }), /*#__PURE__*/React.createElement("input", {
    type: "range",
    min: min,
    max: max,
    value: value,
    onChange: e => onChange && onChange(Number(e.target.value)),
    style: {
      position: 'relative',
      width: '100%',
      appearance: 'none',
      background: 'transparent',
      margin: 0,
      cursor: 'pointer'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 'calc(' + pct + '% - 9px)',
      width: 18,
      height: 18,
      borderRadius: '50%',
      background: 'var(--ink)',
      pointerEvents: 'none',
      boxShadow: '0 2px 8px rgba(0,0,0,.5)'
    }
  })));
}
Object.assign(__ds_scope, { TargetDial });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/earn/TargetDial.jsx", error: String((e && e.message) || e) }); }

// components/earn/TierBadge.jsx
try { (() => {
function TierBadge({
  multiplier = '2x',
  caption = '2x rewards on all expenses',
  size = 96
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      justifyItems: 'center',
      gap: 'var(--space-sm)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: size,
      height: size,
      background: 'var(--coin-gradient)',
      clipPath: 'polygon(50% 0%, 100% 38%, 81% 100%, 19% 100%, 0% 38%)',
      display: 'grid',
      placeItems: 'center',
      boxShadow: '0 12px 30px rgba(0,0,0,.5)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      font: 'var(--stat-weight) ' + size * 0.3 + 'px/1 var(--font-mono)',
      color: 'var(--coin-gold-deep)'
    }
  }, multiplier.toUpperCase())), caption && /*#__PURE__*/React.createElement("div", {
    style: {
      font: 'var(--label-caps-weight) var(--label-caps-size)/1.3 var(--font-sans)',
      letterSpacing: 'var(--label-caps-ls)',
      textTransform: 'uppercase',
      color: 'var(--text-label)',
      textAlign: 'center'
    }
  }, caption));
}
Object.assign(__ds_scope, { TierBadge });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/earn/TierBadge.jsx", error: String((e && e.message) || e) }); }

// components/forms/NameField.jsx
try { (() => {
function NameField({
  value = '',
  placeholder = 'First name',
  onChange,
  autoFocus
}) {
  return /*#__PURE__*/React.createElement("input", {
    value: value,
    placeholder: placeholder,
    autoFocus: autoFocus,
    onChange: e => onChange && onChange(e.target.value),
    style: {
      width: '100%',
      background: 'transparent',
      border: 'none',
      outline: 'none',
      padding: '10px 0',
      font: '400 var(--display-lg-size)/var(--display-lg-lh) var(--font-serif)',
      letterSpacing: 'var(--display-lg-ls)',
      color: 'var(--text-heading)',
      borderBottom: '1px solid var(--border-strong)'
    }
  });
}
Object.assign(__ds_scope, { NameField });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/NameField.jsx", error: String((e && e.message) || e) }); }

// components/forms/NumericKeypad.jsx
try { (() => {
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];
function NumericKeypad({
  onKey
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(3,1fr)',
      gap: 'var(--space-xs)',
      padding: 'var(--space-xs) var(--screen-gutter)'
    }
  }, KEYS.map((k, i) => k === '' ? /*#__PURE__*/React.createElement("div", {
    key: i
  }) : /*#__PURE__*/React.createElement("button", {
    key: i,
    onClick: () => onKey && onKey(k),
    style: {
      height: 48,
      background: 'var(--surface-2)',
      border: 'none',
      borderRadius: 'var(--radius-sm)',
      color: 'var(--text-heading)',
      font: 'var(--title-weight) var(--title-size)/1 var(--font-sans)',
      cursor: 'pointer',
      display: 'grid',
      placeItems: 'center'
    }
  }, k === 'del' ? /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: "delete",
    size: 20,
    color: "var(--ink)"
  }) : k)));
}
Object.assign(__ds_scope, { NumericKeypad });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/NumericKeypad.jsx", error: String((e && e.message) || e) }); }

// components/forms/OtpInput.jsx
try { (() => {
function OtpInput({
  value = '',
  length = 6,
  label = 'Enter the code we sent to',
  destination
}) {
  const chars = value.split('');
  return /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '0 var(--screen-gutter)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      font: 'var(--label-caps-weight) var(--label-caps-size)/1.3 var(--font-sans)',
      letterSpacing: 'var(--label-caps-ls)',
      textTransform: 'uppercase',
      color: 'var(--text-label)'
    }
  }, label, destination ? ' ' + destination : ''), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 'var(--space-sm)',
      marginTop: 'var(--space-md)'
    }
  }, Array.from({
    length
  }).map((_, i) => {
    const active = i === chars.length;
    return /*#__PURE__*/React.createElement("div", {
      key: i,
      style: {
        flex: 1,
        height: 44,
        borderBottom: '2px solid ' + (active ? 'var(--ink)' : 'var(--border-strong)'),
        display: 'grid',
        placeItems: 'center',
        font: 'var(--stat-weight) var(--stat-size)/1 var(--font-mono)',
        color: 'var(--text-heading)'
      }
    }, chars[i] || '');
  })));
}
Object.assign(__ds_scope, { OtpInput });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/OtpInput.jsx", error: String((e && e.message) || e) }); }

// components/rewards/EmptyState.jsx
try { (() => {
function EmptyState({
  title = 'No rewards history found',
  detail,
  action
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gap: 'var(--space-sm)',
      justifyItems: 'center',
      textAlign: 'center',
      padding: 'var(--space-xl) var(--screen-gutter)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      font: '400 var(--body-md-size)/var(--body-md-lh) var(--font-sans)',
      color: 'var(--text-secondary)'
    }
  }, title), detail && /*#__PURE__*/React.createElement("div", {
    style: {
      font: '400 var(--body-sm-size)/var(--body-sm-lh) var(--font-sans)',
      color: 'var(--text-disabled)'
    }
  }, detail), action);
}
Object.assign(__ds_scope, { EmptyState });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/rewards/EmptyState.jsx", error: String((e && e.message) || e) }); }

// components/rewards/RewardsPanel.jsx
try { (() => {
function RewardsPanel({
  available = '₹0',
  lifetime = '₹0'
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      background: 'var(--rewards-gradient)',
      borderRadius: 'var(--radius-card)',
      padding: 'var(--space-lg)',
      display: 'flex',
      alignItems: 'center',
      gap: 'var(--space-md)'
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.CoinObject, {
    size: 64
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gap: 'var(--space-sm)'
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      font: 'var(--title-weight) var(--title-size)/var(--title-lh) var(--font-sans)',
      color: 'var(--text-heading)'
    }
  }, available), /*#__PURE__*/React.createElement("div", {
    style: {
      font: 'var(--label-caps-weight) var(--label-caps-sm-size)/1.3 var(--font-sans)',
      letterSpacing: 'var(--label-caps-sm-ls)',
      textTransform: 'uppercase',
      color: 'var(--text-label)',
      marginTop: 3
    }
  }, "Available Elixir coins")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      font: 'var(--title-weight) var(--title-size)/var(--title-lh) var(--font-sans)',
      color: 'var(--text-heading)'
    }
  }, lifetime), /*#__PURE__*/React.createElement("div", {
    style: {
      font: 'var(--label-caps-weight) var(--label-caps-sm-size)/1.3 var(--font-sans)',
      letterSpacing: 'var(--label-caps-sm-ls)',
      textTransform: 'uppercase',
      color: 'var(--text-label)',
      marginTop: 3
    }
  }, "Lifetime Elixir coins"))));
}
Object.assign(__ds_scope, { RewardsPanel });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/rewards/RewardsPanel.jsx", error: String((e && e.message) || e) }); }

// components/rewards/SupportRow.jsx
try { (() => {
function SupportRow({
  phone = '+91 00000 00000',
  email = 'support@joinelixir.club'
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 'var(--space-base)',
      justifyContent: 'center',
      padding: 'var(--space-md) var(--screen-gutter)',
      font: '400 var(--body-sm-size)/var(--body-sm-lh) var(--font-sans)',
      color: 'var(--text-secondary)'
    }
  }, /*#__PURE__*/React.createElement("span", null, phone), /*#__PURE__*/React.createElement("span", null, email));
}
Object.assign(__ds_scope, { SupportRow });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/rewards/SupportRow.jsx", error: String((e && e.message) || e) }); }

__ds_ns.FilterChip = __ds_scope.FilterChip;

__ds_ns.PriceBlock = __ds_scope.PriceBlock;

__ds_ns.ProductCard = __ds_scope.ProductCard;

__ds_ns.SaleBadge = __ds_scope.SaleBadge;

__ds_ns.ChatBubble = __ds_scope.ChatBubble;

__ds_ns.ChatInput = __ds_scope.ChatInput;

__ds_ns.ConciergeModal = __ds_scope.ConciergeModal;

__ds_ns.ConciergePromptBar = __ds_scope.ConciergePromptBar;

__ds_ns.Button = __ds_scope.Button;

__ds_ns.CoinCounter = __ds_scope.CoinCounter;

__ds_ns.Icon = __ds_scope.Icon;

__ds_ns.SectionHeader = __ds_scope.SectionHeader;

__ds_ns.TabBar = __ds_scope.TabBar;

__ds_ns.TopBar = __ds_scope.TopBar;

__ds_ns.ActiveDaysTracker = __ds_scope.ActiveDaysTracker;

__ds_ns.CoinObject = __ds_scope.CoinObject;

__ds_ns.RecentActivityCard = __ds_scope.RecentActivityCard;

__ds_ns.RewardGateRibbon = __ds_scope.RewardGateRibbon;

__ds_ns.RewardTrophy = __ds_scope.RewardTrophy;

__ds_ns.StatReadout = __ds_scope.StatReadout;

__ds_ns.TargetDial = __ds_scope.TargetDial;

__ds_ns.TierBadge = __ds_scope.TierBadge;

__ds_ns.NameField = __ds_scope.NameField;

__ds_ns.NumericKeypad = __ds_scope.NumericKeypad;

__ds_ns.OtpInput = __ds_scope.OtpInput;

__ds_ns.EmptyState = __ds_scope.EmptyState;

__ds_ns.RewardsPanel = __ds_scope.RewardsPanel;

__ds_ns.SupportRow = __ds_scope.SupportRow;

})();
