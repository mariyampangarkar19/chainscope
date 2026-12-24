// Short definitions shown when a reader hovers or taps a term.
// Keep each one to a sentence or two, with no other jargon in it.

export const GLOSSARY = {
  signature:
    'The unique ID of a transaction. It is created when the wallet signs, so it doubles as proof the wallet approved it.',
  slot: 'Solana groups transactions into slots, roughly every 0.4 seconds. The slot number says when this one was recorded.',
  'fee payer': 'The wallet that paid the network fee. It is usually the wallet that started the transaction.',
  fee: 'What the network charged to process this transaction, paid in SOL.',
  lamport: 'The smallest unit of SOL. One SOL is 1,000,000,000 lamports.',
  'token account':
    'Wallets do not hold tokens directly. Each wallet has a separate small account per token, and that account holds the balance.',
  'program': 'Code that lives on the blockchain, like an app. Transactions ask programs to do things.',
  instruction: 'One request inside a transaction, sent to one program. A transaction can contain several.',
  'inner instruction': 'A request one program made to another while running, such as an exchange asking the Token Program to move funds.',
  'compute units': 'A measure of how much work the network did to run the transaction.',
  'priority tip': 'An optional extra payment that asks validators to process the transaction sooner.',
  'wrapped SOL': 'SOL packaged as a token so programs can treat it like any other token. It turns back into SOL when the account is closed.',
  rent: 'A small refundable SOL deposit every account must keep to exist on Solana.',
  'balance change': 'How much each wallet gained or lost, read from the balances the network recorded before and after.',
} as const

export type GlossaryTerm = keyof typeof GLOSSARY
