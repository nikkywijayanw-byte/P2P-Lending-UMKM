function formatRupiah(number) {
  return 'Rp ' + Number(number || 0).toLocaleString('id-ID')
}

module.exports = { formatRupiah }
