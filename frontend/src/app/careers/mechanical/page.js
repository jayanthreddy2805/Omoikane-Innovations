import CareerTemplate from '@/components/features/careers/CareerTemplate';
import { CAREER_DEPARTMENTS } from '@/data/careers';
import { breadcrumbJsonLd, careerDepartmentJsonLd, serializeJsonLd } from '@/lib/structuredData';

const mechanicalData = CAREER_DEPARTMENTS.mechanical;

export default function MechanicalCareers() {
  return (
    <>
      <script type="application/ld+json">
        {serializeJsonLd([
          careerDepartmentJsonLd({
            path: '/careers/mechanical',
            departmentName: 'Mechanical Engineering',
            roles: mechanicalData.roles,
          }),
          breadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Mechanical Engineering Careers', path: '/careers/mechanical' },
          ]),
        ])}
      </script>
      <CareerTemplate data={mechanicalData} />
    </>
  );
}
