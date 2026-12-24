import { useCallback, useEffect, useState } from 'react'

export function useAsyncData(loadData) {
  const [state, setState] = useState(() => ({
    request: loadData,
    data: null,
    error: '',
    isLoading: true,
  }))
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true

    loadData()
      .then((data) => {
        if (active) {
          setState({ request: loadData, data, error: '', isLoading: false })
        }
      })
      .catch((error) => {
        if (active) {
          setState({
            request: loadData,
            data: null,
            error: error.message || 'Unable to load this workspace.',
            isLoading: false,
          })
        }
      })

    return () => {
      active = false
    }
  }, [attempt, loadData])

  const retry = useCallback(() => {
    setState((current) => ({
      ...current,
      request: loadData,
      error: '',
      isLoading: true,
    }))
    setAttempt((current) => current + 1)
  }, [loadData])

  const isCurrentRequest = state.request === loadData
  return {
    data: isCurrentRequest ? state.data : null,
    error: isCurrentRequest ? state.error : '',
    isLoading: !isCurrentRequest || state.isLoading,
    retry,
  }
}
