import logo from '../images/logo.jpeg'

export default function Header() {
    return (
        <div className='flex flex-row gap-4 items-center justify-around bg-[#191919] py-3 shadow-sm'>
            <img src={logo} alt='FairShare logo'
                className='w-34' />
            <p className='text-4xl text-white   '>
                FairShare
            </p>
            <img src={logo} alt='FairShare logo'
                className='w-34' />
        </div>
    )
}