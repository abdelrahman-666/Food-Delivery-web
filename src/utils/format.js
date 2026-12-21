const egp = new Intl.NumberFormat('en-EG', { style: 'currency', currency: 'EGP' })

export const formatEGP = (value) => egp.format(value ?? 0)

// The API stores UTC; add the zone if the server omitted it
export const formatDate = (value) =>
    new Date(/Z|[+-]\d\d:\d\d$/.test(value) ? value : `${value}Z`).toLocaleString('en-EG', {
        dateStyle: 'medium',
        timeStyle: 'short',
    })