import CareerTemplate from '@/components/features/careers/CareerTemplate';
import { CAREER_DEPARTMENTS } from '@/data/careers';
import { breadcrumbJsonLd, careerDepartmentJsonLd, serializeJsonLd } from '@/lib/structuredData';

const softwareData = CAREER_DEPARTMENTS.software;

export default function SoftwareCareers() {
  return (
    <>
      <script type="application/ld+json">
        {serializeJsonLd([
          careerDepartmentJsonLd({
            path: '/careers/software',
            departmentName: 'Software Development',
            roles: softwareData.roles,
          }),
          breadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Software Development Careers', path: '/careers/software' },
          ]),
        ])}
      </script>
      <CareerTemplate data={softwareData} />
    </>
  );
}
