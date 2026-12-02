// A dedicated graphics chip, from WebGL's renderer name. Integrated graphics (Intel UHD/Iris, AMD "Radeon(TM) Graphics" inside a
// laptop processor, phone chips) is not. Safari on a Mac says only "Apple GPU" (Apple silicon on nearly every Mac sold since 2020).
export const isStrongGpu = (name: string) => /nvidia|geforce|quadro|rtx|radeon\s*(rx|pro|vii|r9)|intel.*arc|apple (m\d|gpu)/i.test(name)
