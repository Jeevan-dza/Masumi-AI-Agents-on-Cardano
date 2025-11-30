"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Fingerprint, Shield, FileCode, Moon, ExternalLink } from "lucide-react"
import { motion } from "framer-motion"

const docs = [
  {
    id: "did",
    title: "What is Cardano DID?",
    icon: Fingerprint,
    color: "text-primary",
    description: "Decentralized Identifiers (DIDs) on Cardano using Atala PRISM",
    content: `Cardano DID (Decentralized Identifier) is a self-sovereign identity solution built on the Cardano blockchain using Atala PRISM. It allows users to own and control their digital identity without relying on centralized authorities.

Key features:
• Self-sovereign: You own your identity
• Verifiable: Credentials can be cryptographically verified
• Portable: Use across different applications
• Privacy-preserving: Share only what's needed`,
  },
  {
    id: "zk",
    title: "Zero-Knowledge Proofs",
    icon: Shield,
    color: "text-secondary",
    description: "Privacy-preserving verification without revealing data",
    content: `Zero-Knowledge Proofs (ZKPs) allow one party to prove to another that a statement is true without revealing any additional information beyond the validity of the statement itself.

In Masumi AI:
• Verify identity without exposing personal data
• Prove transaction validity privately
• Enable confidential smart contract execution
• Maintain privacy while ensuring compliance`,
  },
  {
    id: "plutus",
    title: "Plutus Smart Contracts",
    icon: FileCode,
    color: "text-accent",
    description: "Cardano's native smart contract platform",
    content: `Plutus is Cardano's smart contract development platform. It uses Haskell-based programming for creating secure, formally verified smart contracts.

Benefits:
• Formal verification for security
• Deterministic execution
• Low transaction fees
• Native token support
• Extended UTXO model`,
  },
  {
    id: "midnight",
    title: "Midnight Protocol",
    icon: Moon,
    color: "text-chart-4",
    description: "Privacy-focused sidechain for confidential transactions",
    content: `Midnight is a privacy-focused blockchain that operates as a sidechain to Cardano. It enables confidential smart contracts and private transactions while maintaining regulatory compliance.

Features:
• Confidential smart contracts
• Selective disclosure
• Regulatory compliance
• Zero-knowledge proofs
• Cross-chain interoperability`,
  },
]

export function DocsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Documentation</h1>
        <p className="text-muted-foreground">Learn about the technologies powering Masumi AI</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {docs.map((doc, i) => (
          <motion.div
            key={doc.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="glass glass-hover h-full">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg bg-muted ${doc.color}`}>
                      <doc.icon className="h-6 w-6" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{doc.title}</CardTitle>
                      <CardDescription>{doc.description}</CardDescription>
                    </div>
                  </div>
                  <Badge variant="outline">
                    <ExternalLink className="h-3 w-3 mr-1" />
                    Docs
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground whitespace-pre-line">{doc.content}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
