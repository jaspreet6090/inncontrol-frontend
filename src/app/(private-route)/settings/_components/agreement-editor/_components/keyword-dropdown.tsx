"use client"

import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel } from "@/components/ui/dropdown-menu"
import { Hash, User, Building, Calendar, FileText, Mail, Phone, MapPin } from 'lucide-react'
import type { Editor } from "@tiptap/react"

interface KeywordOption {
  label: string
  value: string
  icon: React.ReactNode
  category: string
}

const keywords: KeywordOption[] = [
  // Tenant Information
  { label: "Tenant Name", value: "{{TENANT_NAME}}", icon: <User className="h-4 w-4" />, category: "Tenant" },
  { label: "Tenant Email", value: "{{TENANT_EMAIL}}", icon: <Mail className="h-4 w-4" />, category: "Tenant" },
  { label: "Tenant Phone", value: "{{TENANT_PHONE}}", icon: <Phone className="h-4 w-4" />, category: "Tenant" },
  { label: "Tenant ID", value: "{{TENANT_ID}}", icon: <Hash className="h-4 w-4" />, category: "Tenant" },
  
  // Property Information
  { label: "Property Address", value: "{{PROPERTY_ADDRESS}}", icon: <MapPin className="h-4 w-4" />, category: "Property" },
  { label: "Property Name", value: "{{PROPERTY_NAME}}", icon: <Building className="h-4 w-4" />, category: "Property" },
  { label: "Unit Number", value: "{{UNIT_NUMBER}}", icon: <Hash className="h-4 w-4" />, category: "Property" },
  { label: "Rent Amount", value: "{{RENT_AMOUNT}}", icon: <Hash className="h-4 w-4" />, category: "Property" },
  
  // Date Information
  { label: "Current Date", value: "{{CURRENT_DATE}}", icon: <Calendar className="h-4 w-4" />, category: "Date" },
  { label: "Lease Start Date", value: "{{LEASE_START_DATE}}", icon: <Calendar className="h-4 w-4" />, category: "Date" },
  { label: "Lease End Date", value: "{{LEASE_END_DATE}}", icon: <Calendar className="h-4 w-4" />, category: "Date" },
  { label: "Due Date", value: "{{DUE_DATE}}", icon: <Calendar className="h-4 w-4" />, category: "Date" },
  
  // Company Information
  { label: "Company Name", value: "{{COMPANY_NAME}}", icon: <Building className="h-4 w-4" />, category: "Company" },
  { label: "Company Address", value: "{{COMPANY_ADDRESS}}", icon: <MapPin className="h-4 w-4" />, category: "Company" },
  { label: "Company Phone", value: "{{COMPANY_PHONE}}", icon: <Phone className="h-4 w-4" />, category: "Company" },
  { label: "Company Email", value: "{{COMPANY_EMAIL}}", icon: <Mail className="h-4 w-4" />, category: "Company" },
  
  // Document Information
  { label: "Document Title", value: "{{DOCUMENT_TITLE}}", icon: <FileText className="h-4 w-4" />, category: "Document" },
  { label: "Document Number", value: "{{DOCUMENT_NUMBER}}", icon: <Hash className="h-4 w-4" />, category: "Document" },
]

interface KeywordDropdownProps {
  editor: Editor | null
}

export function KeywordDropdown({ editor }: KeywordDropdownProps) {
  const insertKeyword = (keyword: string) => {
    if (editor) {
      editor.chain().focus().insertContent(keyword).run()
    }
  }

  const groupedKeywords = keywords.reduce((acc, keyword) => {
    if (!acc[keyword.category]) {
      acc[keyword.category] = []
    }
    acc[keyword.category].push(keyword)
    return acc
  }, {} as Record<string, KeywordOption[]>)

  if (!editor) {
    return null
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button title="Insert Keyword" variant="outline" size="sm">
          <Hash className="h-4 w-4 mr-2" />
          Insert Keyword
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64 max-h-96 overflow-y-auto">
        {Object.entries(groupedKeywords).map(([category, items], categoryIndex) => (
          <div key={category}>
            {categoryIndex > 0 && <DropdownMenuSeparator />}
            <DropdownMenuLabel className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              {category}
            </DropdownMenuLabel>
            {items.map((keyword) => (
              <DropdownMenuItem
                key={keyword.value}
                onClick={() => insertKeyword(keyword.value)}
                className="cursor-pointer flex items-center gap-2"
              >
                {keyword.icon}
                <div className="flex flex-col">
                  <span className="text-sm">{keyword.label}</span>
                  <span className="text-xs text-muted-foreground font-mono">{keyword.value}</span>
                </div>
              </DropdownMenuItem>
            ))}
          </div>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
