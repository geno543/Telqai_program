import { useEffect } from 'react'
import { Build } from '../components/Build'
import { Contact } from '../components/Contact'
import { Curriculum } from '../components/Curriculum'
import { Facts, Numbers, Partners } from '../components/Facts'
import { Hero } from '../components/Hero'
import { Workflow } from '../components/Workflow'

export function Home() {
  useEffect(() => { if (location.hash) document.querySelector(location.hash)?.scrollIntoView({ behavior: 'instant' }) }, [])
  return <><Hero /><Workflow /><Build /><Numbers /><Curriculum /><Facts /><Partners /><Contact /></>
}
