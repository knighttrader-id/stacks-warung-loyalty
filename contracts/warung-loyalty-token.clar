;; Warung Loyalty Token (WARUNG)
;; SIP-010-style minimal implementation (workshop-aligned)
;; - Implements SIP-010 trait (transfer with memo)
;; - Owner-only mint, self/owner burn
;; - Metadata (name, symbol, decimals), total-supply tracking

(define-fungible-token warung-token)

;; --- Owner and errors ---
(define-constant contract-owner tx-sender)          ;; deployer becomes the immutable owner
(define-constant ERR-OWNER-ONLY (err u100))
(define-constant ERR-NOT-TOKEN-OWNER (err u101))
(define-constant ERR-BURN-FAILED (err u102))

;; --- Metadata as (optional (buff 32)) to match trait ---
(define-constant TOKEN-NAME   (some 0x576172756e67204c6f79616c747920546f6b656e)) ;; "Warung Loyalty Token"
(define-constant TOKEN-SYMBOL (some 0x574c54))                                     ;; "WLT"
(define-constant TOKEN-DECIMALS u6)                                               ;; six decimal places

;; --- Supply tracking ---
(define-data-var total-supply uint u0)

;; --- SIP-010 Read-onlys ---
(define-read-only (get-name)           (ok TOKEN-NAME))
(define-read-only (get-symbol)         (ok TOKEN-SYMBOL))
(define-read-only (get-decimals)       (ok TOKEN-DECIMALS))
(define-read-only (get-total-supply)   (ok (var-get total-supply)))
(define-read-only (get-balance (who principal))
  (ok (ft-get-balance warung-token who))
)

;; --- Public functions ---

;; SIP-010 transfer with memo (memo is accepted but not used by ft runtime)
(define-public (transfer (amount uint) (from principal) (to principal) (memo (optional (buff 34))))
  (begin
    (asserts! (is-eq from tx-sender) ERR-NOT-TOKEN-OWNER)
    (ft-transfer? warung-token amount from to)
  )
)

;; Owner-only mint; update total-supply
(define-public (mint (amount uint) (to principal))
  (begin
    (asserts! (is-eq tx-sender contract-owner) ERR-OWNER-ONLY)
    (match (ft-mint? warung-token amount to)
      result (begin
        (var-set total-supply (+ (var-get total-supply) amount))
        (ok result)
      )
      error (err error)
    )
  )
)

;; Burn from `target` balance; allowed by target or owner; update total-supply
(define-public (burn (amount uint) (target principal))
  (begin
    (asserts! (or (is-eq tx-sender target) (is-eq tx-sender contract-owner)) ERR-OWNER-ONLY)
    (match (ft-burn? warung-token amount target)
      result (begin
        (var-set total-supply (- (var-get total-supply) amount))
        (ok result)
      )
      error ERR-BURN-FAILED
    )
  )
)