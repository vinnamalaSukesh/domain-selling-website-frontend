'use client'

import { useState } from 'react'
import { X, Loader2, TrendingUp } from 'lucide-react'

export default function AuctionModal({ isOpen, onClose, onSubmit, domain, loading, error }) {
  const [minBid, setMinBid] = useState('')
  const [biddingDays, setBiddingDays] = useState('7')
  const [formError, setFormError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')

    if (!minBid || !biddingDays) {
      setFormError('Both Min Bid and Bidding Time are required')
      return
    }

    const minBidNum = parseFloat(minBid)
    const biddingDaysNum = parseInt(biddingDays)

    if (isNaN(minBidNum) || isNaN(biddingDaysNum)) {
      setFormError('Please enter valid numbers')
      return
    }

    if (minBidNum <= 0) {
      setFormError('Min bid must be greater than 0')
      return
    }

    if (biddingDaysNum < 1 || biddingDaysNum > 30) {
      setFormError('Bidding time must be between 1 and 30 days')
      return
    }

    const biddingEndDate = new Date()
    biddingEndDate.setDate(biddingEndDate.getDate() + biddingDaysNum)

    await onSubmit({ minBid: minBidNum, biddingTime: biddingEndDate.toISOString() })
  }

  const handleClose = () => {
    setMinBid('')
    setBiddingDays('7')
    setFormError('')
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-md w-full shadow-2xl">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Start Auction</h2>
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600 transition"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="mb-4">
            <p className="text-gray-600">
              Set up auction for <span className="font-semibold">{domain?.name}</span>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Minimum Bid
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                  {domain?.currency || '$'}
                </span>
                <input
                  type="number"
                  step="0.01"
                  value={minBid}
                  onChange={(e) => setMinBid(e.target.value)}
                  className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="Enter minimum bid amount"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Bidding Time (Days)
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="1"
                  max="30"
                  value={biddingDays}
                  onChange={(e) => setBiddingDays(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="Enter bidding duration in days"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Auction will end after {biddingDays || '0'} days from now
              </p>
            </div>

            {(formError || error) && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-sm text-red-600">{formError || error}</p>
              </div>
            )}

            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={handleClose}
                className="flex-1 py-3 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-3 px-4 bg-gradient-to-r from-indigo-500 to-indigo-600 text-white rounded-lg hover:from-indigo-600 hover:to-indigo-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Starting Auction...
                  </>
                ) : (
                  <>
                    <TrendingUp className="w-5 h-5" />
                    Start Auction
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}