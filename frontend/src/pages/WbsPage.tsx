import { WbsPage as FeatureWbsPage } from '../features/wbs/components/WbsPage'

export function WbsPage(props: { projectName: string }) {
  return <FeatureWbsPage projectName={props.projectName} />
}

